import os
from dotenv import load_dotenv

load_dotenv()

def generate_text(prompt):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return ("Demo mode: Add your Gemini API key to the .env file to enable live AI generation. "
                "This placeholder is not an AI-generated result.\n\n"
                "Prompt prepared for the AI service:\n" + prompt)
    try:
        from google import genai
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )
        return response.text or "The AI service returned an empty response."
    except Exception as exc:
        return f"AI request failed. Check your API key, internet connection and model availability. Details: {exc}"

def score_lead(budget, interest, enquiry_count):
    # Simple demo heuristic. Tune these values for the chosen business domain.
    score = 0
    score += 30 if budget >= 10000 else (20 if budget >= 3000 else 10 if budget > 0 else 0)
    score += 30 if interest.strip() else 0
    score += min(max(enquiry_count, 0) * 10, 40)
    return min(score, 100)
