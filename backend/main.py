
import sys
import os
import hmac
from pathlib import Path

from fastapi import FastAPI, HTTPException, Header, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Allow backend to import existing root-level Python modules
ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

import database
import ai_tools


app = FastAPI(
    title="GrowthPilot AI API",
    description="Backend API for GrowthPilot AI",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# The React app calls the private scoring endpoint through Express.
# Older CRUD routes are retained for compatibility, but must never be public.
@app.middleware("http")
async def protect_legacy_api_routes(request: Request, call_next):
    if request.url.path.startswith("/api/") and request.url.path != "/api/health":
        service_secret = os.getenv("FASTAPI_SERVICE_SECRET", "")
        supplied_token = request.headers.get("x-service-token", "")
        if not service_secret:
            return JSONResponse(
                status_code=503,
                content={"detail": "Internal API authentication is not configured"},
            )
        if not hmac.compare_digest(supplied_token, service_secret):
            return JSONResponse(
                status_code=401,
                content={"detail": "Unauthorized internal API request"},
            )
    return await call_next(request)


# ---------------------------------
# REQUEST MODELS
# ---------------------------------

class LeadCreate(BaseModel):
    name: str
    email: str = ""
    interest: str = ""
    budget: float = Field(default=0, ge=0)
    enquiry_count: int = Field(default=1, ge=0)
    engagement_points: float = Field(default=0, ge=0)
    fit_points: float = Field(default=0, ge=0)
    recency_points: float = Field(default=0, ge=0)


class LeadStatusUpdate(BaseModel):
    status: str


class FollowupCreate(BaseModel):
    lead_id: int
    message: str


class PostCreate(BaseModel):
    platform: str
    planned_date: str
    content: str


class CampaignCreate(BaseModel):
    business: str
    product: str
    plan: str


class AIRequest(BaseModel):
    prompt: str


class ScoreRequest(BaseModel):
    budget: float = Field(default=0, ge=0)
    interest: str = ""
    enquiry_count: int = Field(default=1, ge=0)
    engagement_points: float = Field(default=0, ge=0)
    fit_points: float = Field(default=0, ge=0)
    recency_points: float = Field(default=0, ge=0)


class InternalScoreRequest(ScoreRequest):
    pass


# ---------------------------------
# HELPER FUNCTIONS
# ---------------------------------

def calculate_lead_score(data):
    return ai_tools.score_lead(
        budget=data.budget,
        interest=data.interest,
        enquiry_count=data.enquiry_count,
        engagement_points=data.engagement_points,
        fit_points=data.fit_points,
        recency_points=data.recency_points
    )


def get_lead_category(score):
    return ai_tools.classify_lead(score)


# ---------------------------------
# DATABASE INITIALIZATION
# ---------------------------------

@app.on_event("startup")
def startup():
    database.init_db()


# ---------------------------------
# HOME AND HEALTH
# ---------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to GrowthPilot AI API",
        "status": "running"
    }


@app.get("/api/health")
def health():
    return {"status": "healthy"}


# ---------------------------------
# LEAD MANAGEMENT
# ---------------------------------

@app.get("/api/leads")
def get_leads():
    return database.get_leads()


@app.post("/api/leads")
def create_lead(lead: LeadCreate):

    if not lead.name.strip():
        raise HTTPException(
            status_code=400,
            detail="Lead name is required"
        )

    score = calculate_lead_score(lead)

    database.add_lead(
        lead.name,
        lead.email,
        lead.interest,
        lead.budget,
        lead.enquiry_count,
        score
    )

    return {
        "message": "Lead created successfully",
        "score": score,
        "category": get_lead_category(score)
    }


@app.patch("/api/leads/{lead_id}/status")
def update_status(lead_id: int, data: LeadStatusUpdate):

    allowed = ["New", "Contacted", "Converted", "Lost"]

    if data.status not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Invalid lead status"
        )

    if not any(
        lead["id"] == lead_id
        for lead in database.get_leads()
    ):
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    database.update_lead_status(lead_id, data.status)

    return {"message": "Lead status updated"}


# ---------------------------------
# AI LEAD SCORING
# ---------------------------------

@app.post("/api/score-lead")
def score_lead(data: ScoreRequest):

    score = calculate_lead_score(data)

    return {
        "score": score,
        "category": get_lead_category(score),
        "factors": {
            "budget": data.budget,
            "interest": data.interest,
            "enquiry_count": data.enquiry_count,
            "engagement_points": data.engagement_points,
            "fit_points": data.fit_points,
            "recency_points": data.recency_points
        }
    }


# ---------------------------------
# FOLLOW-UP MANAGEMENT
# ---------------------------------

@app.get("/api/followups")
def get_followups():
    return database.get_followups()


@app.post("/api/followups")
def create_followup(data: FollowupCreate):

    if not any(
        lead["id"] == data.lead_id
        for lead in database.get_leads()
    ):
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    database.add_followup(data.lead_id, data.message)

    return {
        "message": "Follow-up saved successfully"
    }


# ---------------------------------
# AI TEXT GENERATION
# ---------------------------------

@app.post("/api/ai/generate")
def generate_ai_text(data: AIRequest):

    if not data.prompt.strip():
        raise HTTPException(
            status_code=400,
            detail="Prompt is required"
        )

    result = ai_tools.generate_text(data.prompt)

    return {
        "generated_text": result
    }


# ---------------------------------
# SOCIAL MEDIA PLANNER
# ---------------------------------

@app.get("/api/posts")
def get_posts():
    return database.get_posts()


@app.post("/api/posts")
def create_post(data: PostCreate):

    database.add_post(
        data.platform,
        data.planned_date,
        data.content
    )

    return {
        "message": "Social media post saved"
    }


# ---------------------------------
# MARKETING CAMPAIGNS
# ---------------------------------

@app.get("/api/campaigns")
def get_campaigns():
    return database.get_campaigns()


@app.post("/api/campaigns")
def create_campaign(data: CampaignCreate):

    database.add_campaign(
        data.business,
        data.product,
        data.plan
    )

    return {
        "message": "Campaign saved successfully"
    }


# ---------------------------------
# PROTECTED INTERNAL AI ENDPOINT
# ---------------------------------

@app.post("/internal/ai/score-lead")
def internal_ai_score_lead(
    data: InternalScoreRequest,
    x_service_token: str = Header(default="")
):

    service_secret = os.getenv("FASTAPI_SERVICE_SECRET")

    if not service_secret:
        raise HTTPException(
            status_code=503,
            detail="AI service authentication is not configured"
        )

    if not hmac.compare_digest(
        x_service_token,
        service_secret
    ):
        raise HTTPException(
            status_code=401,
            detail="Unauthorized service request"
        )

    score = calculate_lead_score(data)

    return {
        "score": score,
        "category": get_lead_category(score)
    }


# Run with:
# python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
