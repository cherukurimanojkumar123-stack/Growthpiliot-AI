
import os
import math
from dotenv import load_dotenv

load_dotenv()


# ---------------------------------
# AI CONTENT GENERATION
# ---------------------------------

def generate_text(prompt):
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        return (
            "Demo mode: Add your Gemini API key to the .env file "
            "to enable live AI generation.\n\n"
            "Prompt prepared for the AI service:\n" + prompt
        )

    try:
        from google import genai

        client = genai.Client(api_key=api_key)

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        return response.text or "The AI service returned an empty response."

    except Exception as exc:
        return (
            "AI request failed. Check your API key, internet connection "
            f"and model availability. Details: {exc}"
        )


# ---------------------------------
# SMART AI LEAD SCORING
# ---------------------------------

def _safe_number(value):
    """Convert input into a safe, non-negative number."""

    try:
        number = float(value)

        if not math.isfinite(number):
            return 0

        return max(number, 0)

    except (TypeError, ValueError):
        return 0


def score_lead(
    budget,
    interest,
    enquiry_count,
    engagement_points=0,
    fit_points=0,
    recency_points=0
):
    """
    Calculate a rule-based lead score out of 100.

    Factors:
    Budget: 20 points
    Interest: 20 points
    Enquiries: 20 points
    Engagement: 15 points
    Company fit: 15 points
    Recent activity: 10 points
    """

    score = 0

    # 1. Budget score (20 points)
    budget = _safe_number(budget)

    if budget >= 10000:
        score += 20
    elif budget >= 3000:
        score += 14
    elif budget > 0:
        score += 7

    # 2. Interest signal (20 points)
    if isinstance(interest, str) and interest.strip():
        score += 20

    # 3. Enquiry count (20 points)
    enquiry_count = int(_safe_number(enquiry_count))
    score += min(enquiry_count * 10, 20)

    # 4. Engagement score (15 points)
    engagement_points = min(_safe_number(engagement_points), 30)
    score += round((engagement_points / 30) * 15)

    # 5. Company fit score (15 points)
    fit_points = min(_safe_number(fit_points), 30)
    score += round((fit_points / 30) * 15)

    # 6. Recent activity score (10 points)
    recency_points = min(_safe_number(recency_points), 30)
    score += round((recency_points / 30) * 10)

    return min(int(score), 100)


# ---------------------------------
# LEAD CLASSIFICATION
# ---------------------------------

def classify_lead(score):

    score = _safe_number(score)

    if score >= 70:
        return "Hot"

    elif score >= 40:
        return "Warm"

    return "Cold"
