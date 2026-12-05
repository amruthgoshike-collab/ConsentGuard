
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List


# Create the ConsentGuard application
app = FastAPI(
    title="ConsentGuard API",
    description="AI-powered privacy assistant",
    version="1.0.0"
)


# Connect frontend with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Structure of each form field
class FormField(BaseModel):
    name: str
    field_type: str
    required: bool = False


# Structure of the frontend request
class AnalysisRequest(BaseModel):
    service_name: str
    purpose: str
    fields: List[FormField]


# Homepage
@app.get("/")
def home():
    return {
        "message": "Welcome to ConsentGuard API",
        "status": "running"
    }


# Backend health check
@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


# Analyze form endpoint
@app.post("/analyze")
def analyze_form(request: AnalysisRequest):

    results = []

    for field in request.fields:

        results.append({
            "field_name": field.name,
            "field_type": field.field_type,
            "required": field.required,
            "status": "pending_review",
            "explanation": (
                "Privacy assessment will be implemented "
                "in the next development stage."
            )
        })

    return {
        "service_name": request.service_name,
        "purpose": request.purpose,
        "total_fields": len(request.fields),
        "results": results
    }
