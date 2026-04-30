from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import (
    InteractionCreate,
    InteractionUpdate,
    InteractionResponse,
    HCPProfileResponse,
)
from app.models.interaction import Interaction
from app.models.hcp_profile import HCPProfile
from app.tools import (
    log_interaction_tool,
    edit_interaction_tool,
    hcp_profile_lookup_tool,
    followup_recommendation_tool,
    interaction_search_tool,
)
from typing import List, Optional
from datetime import datetime

router = APIRouter(prefix="/api", tags=["interactions"])


@router.post("/log-interaction", response_model=dict)
def log_interaction(
    interaction: InteractionCreate,
    db: Session = Depends(get_db)
):
    """
    Log a new HCP interaction.
    """
    tool_input = {
        "hcp_name": interaction.hcp_name or f"HCP_{interaction.hcp_id}",
        "interaction_type": interaction.interaction_type,
        "interaction_date": interaction.interaction_date.isoformat(),
        "attendees": interaction.attendees,
        "topics_discussed": interaction.topics_discussed,
        "materials_shared": interaction.materials_shared or [],
        "samples_distributed": interaction.samples_distributed or [],
        "hcp_sentiment": interaction.hcp_sentiment,
        "outcomes": interaction.outcomes,
        "follow_up_actions": interaction.follow_up_actions or [],
        "user_id": interaction.created_by,
        "db_session": db,
    }

    result = log_interaction_tool(tool_input)

    if result.get("status") == "error":
        raise HTTPException(status_code=400, detail=result.get("message"))

    return result


@router.put("/edit-interaction/{interaction_id}", response_model=dict)
def edit_interaction(
    interaction_id: int,
    updates: InteractionUpdate,
    user_id: str = "system_user",
    db: Session = Depends(get_db)
):
    """
    Update an existing interaction.
    """
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()

    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")

    update_dict = updates.model_dump(exclude_unset=True)

    tool_input = {
        "interaction_id": interaction_id,
        "updates": update_dict,
        "user_id": user_id,
        "db_session": db,
    }

    result = edit_interaction_tool(tool_input)

    if result.get("status") == "error":
        raise HTTPException(status_code=400, detail=result.get("message"))

    return result


@router.get("/hcp-history/{doctor_name}", response_model=dict)
def get_hcp_history(
    doctor_name: str,
    db: Session = Depends(get_db)
):
    """
    Get HCP profile and interaction history.
    """
    tool_input = {
        "hcp_name": doctor_name,
        "hcp_id": None,
        "db_session": db,
    }

    result = hcp_profile_lookup_tool(tool_input)

    if result.get("status") == "error":
        raise HTTPException(status_code=404, detail=result.get("message"))

    return result


@router.post("/followup-recommendation", response_model=dict)
def get_followup_recommendation(
    hcp_id: int,
    recent_sentiment: str = "Neutral",
    topics: List[str] = None,
    db: Session = Depends(get_db)
):
    """
    Get AI-generated follow-up recommendations for an HCP.
    """
    tool_input = {
        "hcp_id": hcp_id,
        "recent_sentiment": recent_sentiment,
        "topics_discussed": topics or [],
        "db_session": db,
    }

    result = followup_recommendation_tool(tool_input)

    if result.get("status") == "error":
        raise HTTPException(status_code=400, detail=result.get("message"))

    return result


@router.get("/search", response_model=dict)
def search_interactions(
    q: str = "",
    search_type: str = "keyword",
    db: Session = Depends(get_db)
):
    """
    Search interactions by doctor, product, or keyword.
    """
    if not q:
        raise HTTPException(status_code=400, detail="Search query is required")

    tool_input = {
        "query": q,
        "search_type": search_type,
        "db_session": db,
    }

    result = interaction_search_tool(tool_input)

    if result.get("status") == "error":
        raise HTTPException(status_code=400, detail=result.get("message"))

    return result


@router.get("/interactions/{interaction_id}", response_model=InteractionResponse)
def get_interaction(
    interaction_id: int,
    db: Session = Depends(get_db)
):
    """
    Get a specific interaction by ID.
    """
    interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()

    if not interaction:
        raise HTTPException(status_code=404, detail="Interaction not found")

    return interaction


@router.get("/interactions", response_model=List[InteractionResponse])
def list_interactions(
    skip: int = 0,
    limit: int = 20,
    hcp_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """
    List all interactions with optional filtering.
    """
    query = db.query(Interaction)

    if hcp_id:
        query = query.filter(Interaction.hcp_id == hcp_id)

    interactions = query.order_by(Interaction.interaction_date.desc()).offset(skip).limit(limit).all()

    return interactions


@router.post("/hcp-profiles", response_model=HCPProfileResponse)
def create_hcp_profile(
    profile: dict,
    db: Session = Depends(get_db)
):
    """
    Create a new HCP profile.
    """
    existing = db.query(HCPProfile).filter(HCPProfile.name == profile.get("name")).first()

    if existing:
        raise HTTPException(status_code=400, detail="HCP profile already exists")

    hcp = HCPProfile(**profile)
    db.add(hcp)
    db.commit()
    db.refresh(hcp)

    return hcp


@router.get("/hcp-profiles/{hcp_id}", response_model=HCPProfileResponse)
def get_hcp_profile(
    hcp_id: int,
    db: Session = Depends(get_db)
):
    """
    Get HCP profile by ID.
    """
    hcp = db.query(HCPProfile).filter(HCPProfile.id == hcp_id).first()

    if not hcp:
        raise HTTPException(status_code=404, detail="HCP profile not found")

    return hcp
