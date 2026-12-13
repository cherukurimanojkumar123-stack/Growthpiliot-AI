# GrowthPilot AI

A beginner-friendly hackathon prototype for AI-powered lead management and marketing assistance.

## Requirements
- Python 3.10 or newer
- Internet connection for live Gemini AI features
- A Gemini API key for live AI generation (optional for the rest of the demo)

## Setup (Windows)
1. Extract the project folder.
2. Open the folder in VS Code.
3. Open Terminal in VS Code.
4. Create a virtual environment:

   ```bash
   python -m venv .venv
   .venv\Scripts\activate
   ```

5. Install dependencies:

   ```bash
   pip install -r requirements.txt
   ```

6. Optional: copy `.env.example` to `.env` and add your Gemini API key.
7. Run the app:

   ```bash
   streamlit run app.py
   ```

## Current prototype modules
- Lead management with SQLite storage
- Transparent rule-based lead scoring
- Follow-up message drafting and saving
- AI content generation interface
- Social media post planner
- AI campaign generation and saving
- Basic business analytics

## Important notes
- Lead scoring is a simple heuristic, not a trained machine-learning model.
- Without a Gemini API key, AI pages show a clearly labelled demo-mode prompt rather than pretending to generate AI output.
- Use synthetic sample data during development. Do not upload real customer personal information to an AI service without appropriate permission and safeguards.
- This is a prototype; automated email/social posting and authentication are not implemented.
