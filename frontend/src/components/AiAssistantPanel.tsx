
import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Send,
  X,
  Trash2,
  Mic,
  Volume2,
  Sparkles,
  Database,
  Lock,
} from 'lucide-react';
import {
  apiFetch,
  apiFetchStream,
  AuthUser,
  ChatMessageItem,
} from '../lib/apiClient';
import { GrowthPilotSettings } from '../types/settings';

interface AiAssistantPanelProps {
  open: boolean;
  onClose?: () => void;
  embedded?: boolean;
  authUser: AuthUser | null;
  settings: GrowthPilotSettings;
  activeWorkspaceName: string;
  messages: ChatMessageItem[];
  onMessagesChange: React.Dispatch<React.SetStateAction<ChatMessageItem[]>>;
  onOpenAuth: () => void;
}

const SUGGESTED_PROMPTS = [
  'Verify my top 3 AI-scored leads and suggest next follow-ups',
  'Why is Wednesday 9am our highest engagement cadence slot?',
  'How can we lower customer acquisition cost by 20% next month?',
  'Summarize my scheduled social posts and pipeline value',
];

interface ChatStreamEvent {
  type: 'chunk' | 'done' | 'error';
  text?: string;
  error?: string;
  userMessage?: ChatMessageItem;
  assistantMessage?: ChatMessageItem;
  modelUsed?: string;
  groundedInDatabase?: boolean;
}

export const AiAssistantPanel: React.FC<AiAssistantPanelProps> = ({
  open,
  onClose,
  embedded = false,
  authUser,
  settings,
  activeWorkspaceName,
  messages,
  onMessagesChange,
  onOpenAuth,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  if (!open && !embedded) return null;

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = settings.voiceAudio.speechRate || 1;

    utterance.pitch =
      settings.voiceAudio.voicePersona === 'Calm Strategist'
        ? 0.92
        : settings.voiceAudio.voicePersona === 'Warm Coach'
        ? 1.12
        : 1.0;

    window.speechSynthesis.speak(utterance);
  };

  const handleVoiceInput = () => {
    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionLike;
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => SpeechRecognitionLike;
        }
      ).webkitSpeechRecognition;

    if (!SpeechRec) {
      setError('Voice recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    setListening(true);

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';

      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }

      setListening(false);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const sendPrompt = async (promptText: string) => {
    const clean = promptText.trim();

    if (!clean || loading) return;

    if (!authUser) {
      onOpenAuth();
      return;
    }

    setError(null);
    setLoading(true);

    const optimisticId = `opt-${Date.now()}`;
    const assistantPlaceholderId = `stream-${Date.now()}`;

    onMessagesChange((prev) => [
      ...prev,
      {
        id: optimisticId,
        role: 'user',
        content: clean,
        createdAt: new Date().toISOString(),
      },
    ]);

    setInput('');

    const timeoutSeconds = Math.max(
      10,
      settings.advancedSettings.apiTimeoutSeconds || 30
    );

    const controller = new AbortController();

    const timeoutId = window.setTimeout(
      () => controller.abort(),
      timeoutSeconds * 1000
    );

    let streamedText = '';
    let completed = false;

    try {
      const response = await apiFetchStream('/api/chat/ask', {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({
          message: clean,
          activeWorkspaceName,
        }),
      });

      if (!response.body) {
        throw new Error('Streaming response is not available.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      const processEvent = (eventText: string) => {
        const dataLines = eventText
          .split('\n')
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).trim());

        if (!dataLines.length) return;

        const eventData = dataLines.join('\n');
        const event = JSON.parse(eventData) as ChatStreamEvent;

        if (event.type === 'chunk') {
          if (typeof event.text === 'string' && event.text) {
            streamedText += event.text;

            onMessagesChange((prev) => {
              const exists = prev.some(
                (msg) => msg.id === assistantPlaceholderId
              );

              if (!exists) {
                return [
                  ...prev,
                  {
                    id: assistantPlaceholderId,
                    role: 'assistant',
                    content: streamedText,
                    createdAt: new Date().toISOString(),
                  },
                ];
              }

              return prev.map((msg) =>
                msg.id === assistantPlaceholderId
                  ? { ...msg, content: streamedText }
                  : msg
              );
            });
          }
        } else if (event.type === 'error') {
          throw new Error(event.error || 'Gemini streaming failed.');
        } else if (event.type === 'done') {
          if (!event.userMessage || !event.assistantMessage) {
            throw new Error('The server returned an incomplete chat response.');
          }

          completed = true;

          onMessagesChange((prev) => [
            ...prev.filter(
              (msg) =>
                msg.id !== optimisticId &&
                msg.id !== assistantPlaceholderId
            ),
            event.userMessage!,
            event.assistantMessage!,
          ]);
        }
      };

      while (true) {
        const { value, done } = await reader.read();

        if (done) {
          buffer += decoder.decode();
        } else {
          buffer += decoder.decode(value, { stream: true });
        }

        let separatorIndex = buffer.indexOf('\n\n');

        while (separatorIndex !== -1) {
          const eventText = buffer.slice(0, separatorIndex);
          buffer = buffer.slice(separatorIndex + 2);

          processEvent(eventText);

          if (completed) break;

          separatorIndex = buffer.indexOf('\n\n');
        }

        if (completed || done) break;
      }

      if (!completed) {
        if (buffer.trim()) {
          processEvent(buffer);
        }

        if (!completed) {
          throw new Error('The AI response stream ended unexpectedly.');
        }
      }

      // Speak the completed streamed response.
      if (settings.voiceAudio.voiceOutputEnabled && streamedText.trim()) {
        speakText(streamedText);
      }
    } catch (err) {
      onMessagesChange((prev) =>
        prev.filter(
          (msg) =>
            msg.id !== optimisticId &&
            msg.id !== assistantPlaceholderId
        )
      );

      if (err instanceof DOMException && err.name === 'AbortError') {
        setError(
          `Request timed out after ${timeoutSeconds}s (configurable in Advanced Settings).`
        );
      } else {
        setError(
          err instanceof Error
            ? err.message
            : 'Could not connect to GrowthPilot AI.'
        );
      }
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!authUser) {
      onMessagesChange([]);
      return;
    }

    try {
      await apiFetch('/api/chat', { method: 'DELETE' });
      onMessagesChange([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to clear chat history.'
      );
    }
  };

  const containerStyle: React.CSSProperties = {
    backgroundColor: 'var(--gp-surface)',
    borderColor: 'var(--gp-border-strong)',
  };

  const content = (
    <div
      className={
        embedded
          ? 'rounded-[20px] border flex flex-col h-[640px] overflow-hidden'
          : 'w-full max-w-[430px] h-[85vh] max-h-[680px] rounded-[24px] border shadow-2xl flex flex-col overflow-hidden'
      }
      style={containerStyle}
    >
      {/* Header */}
      <div
        className="px-4 py-3.5 border-b flex items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--gp-surface-alt)',
          borderColor: 'var(--gp-border)',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--gp-accent)',
              color: '#FFFFFF',
            }}
          >
            <Bot size={16} />
          </div>

          <div className="min-w-0">
            <div
              className="font-display text-[14px] font-bold truncate"
              style={{ color: 'var(--gp-text-primary)' }}
            >
              GrowthPilot AI Assistant
            </div>

            <div
              className="text-[11px] flex items-center gap-1.5 truncate"
              style={{ color: 'var(--gp-text-muted)' }}
            >
              <Database size={10} style={{ color: 'var(--gp-accent-bright)' }} />
              <span>
                {settings.chatPreferences.assistantMode} · {settings.aiBehavior.modelTier}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button
              onClick={handleClearHistory}
              title="Clear chat history"
              className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--gp-text-muted)' }}
            >
              <Trash2 size={14} />
            </button>
          )}

          {!embedded && onClose && (
            <button
              onClick={onClose}
              title="Close assistant"
              className="p-1.5 rounded-lg hover:opacity-80 cursor-pointer"
              style={{ color: 'var(--gp-text-muted)' }}
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Sign-in Prompt Banner */}
      {!authUser && (
        <div
          className="px-4 py-3 border-b flex items-center justify-between gap-2 text-[12px]"
          style={{
            backgroundColor: 'var(--gp-accent-soft)',
            borderColor: 'var(--gp-border)',
          }}
        >
          <span
            className="flex items-center gap-1.5"
            style={{ color: 'var(--gp-text-primary)' }}
          >
            <Lock size={13} style={{ color: 'var(--gp-accent-bright)' }} />
            Sign in to verify live database metrics with Gemini AI
          </span>

          <button
            onClick={onOpenAuth}
            className="px-2.5 py-1 rounded-lg text-[11.5px] font-semibold text-white shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--gp-accent)' }}
          >
            Sign In
          </button>
        </div>
      )}

      {/* Messages Viewport */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {messages.length === 0 ? (
          <div className="my-auto flex flex-col gap-3 text-center px-2">
            <div
              className="w-11 h-11 rounded-2xl mx-auto flex items-center justify-center"
              style={{
                backgroundColor: 'var(--gp-accent-soft)',
                color: 'var(--gp-accent-bright)',
              }}
            >
              <Sparkles size={20} />
            </div>

            <div>
              <h3
                className="font-display text-[15px] font-bold"
                style={{ color: 'var(--gp-text-primary)' }}
              >
                Ask anything about your growth data
              </h3>

              <p
                className="text-[12px] mt-1 leading-relaxed"
                style={{ color: 'var(--gp-text-muted)' }}
              >
                Powered by Gemini AI and grounded in your private Cloud SQL
                leads, scores, and campaign schedule.
              </p>
            </div>

            {settings.chatPreferences.showSuggestedPrompts && (
              <div className="flex flex-col gap-1.5 mt-2 text-left">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    onClick={() => sendPrompt(p)}
                    className="p-2.5 rounded-xl border text-[12px] transition-colors cursor-pointer hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--gp-surface-alt)',
                      borderColor: 'var(--gp-border)',
                      color: 'var(--gp-text-secondary)',
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';

            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className="max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap"
                  style={{
                    backgroundColor: isUser
                      ? 'var(--gp-accent)'
                      : 'var(--gp-surface-alt)',
                    color: isUser ? '#FFFFFF' : 'var(--gp-text-primary)',
                    border: isUser ? 'none' : '1px solid var(--gp-border)',
                  }}
                >
                  {msg.content}

                  {!isUser &&
                    (settings.voiceAudio.voiceOutputEnabled ||
                      settings.chatPreferences.showConfidenceSummary) && (
                      <div
                        className="mt-2 pt-1.5 border-t flex items-center justify-between gap-3 text-[10.5px]"
                        style={{ borderColor: 'var(--gp-border)' }}
                      >
                        {settings.chatPreferences.showConfidenceSummary ? (
                          <span style={{ color: 'var(--gp-text-muted)' }}>
                            {settings.aiBehavior.modelTier} ·{' '}
                            {settings.aiBehavior.groundingWithWorkspaceData
                              ? 'Grounded in Workspace DB'
                              : 'General Mode'}
                          </span>
                        ) : (
                          <span />
                        )}

                        {settings.voiceAudio.voiceOutputEnabled && (
                          <button
                            onClick={() => speakText(msg.content)}
                            title="Read aloud"
                            className="flex items-center gap-1 opacity-80 hover:opacity-100 cursor-pointer shrink-0"
                            style={{ color: 'var(--gp-accent-bright)' }}
                          >
                            <Volume2 size={12} />
                            <span>Listen</span>
                          </button>
                        )}
                      </div>
                    )}
                </div>
              </div>
            );
          })
        )}

        {loading && (
          <div className="flex justify-start">
            <div
              className="rounded-2xl px-3.5 py-2.5 text-[12.5px] border"
              style={{
                backgroundColor: 'var(--gp-surface-alt)',
                borderColor: 'var(--gp-border)',
                color: 'var(--gp-text-muted)',
              }}
            >
              {messages.some((msg) => msg.id.startsWith('stream-'))
                ? 'GrowthPilot AI is responding...'
                : 'Verifying workspace data & connecting to Gemini...'}
            </div>
          </div>
        )}

        {error && (
          <div
            className="p-3 rounded-xl text-[12px] border"
            style={{
              backgroundColor: 'rgba(220, 38, 38, 0.12)',
              borderColor: 'rgba(220, 38, 38, 0.35)',
              color: '#FCA5A5',
            }}
          >
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="p-3 border-t flex items-center gap-2"
        style={{
          backgroundColor: 'var(--gp-surface-alt)',
          borderColor: 'var(--gp-border)',
        }}
      >
        {settings.voiceAudio.voiceInputEnabled && (
          <button
            type="button"
            onClick={handleVoiceInput}
            title="Voice input"
            className="p-2 rounded-xl border cursor-pointer shrink-0"
            style={{
              backgroundColor: listening
                ? 'var(--gp-accent)'
                : 'var(--gp-surface)',
              borderColor: 'var(--gp-border)',
              color: listening ? '#FFFFFF' : 'var(--gp-text-secondary)',
            }}
          >
            <Mic size={15} />
          </button>
        )}

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !e.shiftKey &&
              settings.chatPreferences.enterToSend
            ) {
              e.preventDefault();
              sendPrompt(input);
            }
          }}
          placeholder="Ask GrowthPilot AI to verify metrics..."
          className="flex-1 bg-transparent text-[13px] outline-none px-2 py-1.5"
          style={{ color: 'var(--gp-text-primary)' }}
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2.5 rounded-xl text-white cursor-pointer disabled:opacity-50 shrink-0"
          style={{ backgroundColor: 'var(--gp-accent)' }}
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {content}
    </div>
  );
};

interface SpeechRecognitionResultItem {
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultItem>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
}
