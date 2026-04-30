from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class InteractionCreate(BaseModel):
    hcp_id: Optional[int] = None
    hcp_name: Optional[str] = None
    interaction_type: str
    interaction_date: datetime
    attendees: List[str]
    topics_discussed: str
    materials_shared: Optional[List[str]] = []
    samples_distributed: Optional[List[str]] = []
    hcp_sentiment: str
    outcomes: Optional[str] = None
    follow_up_actions: Optional[List[str]] = []
    interaction_notes: Optional[str] = None
    created_by: str


class InteractionUpdate(BaseModel):
    interaction_type: Optional[str] = None
    interaction_date: Optional[datetime] = None
    attendees: Optional[List[str]] = None
    topics_discussed: Optional[str] = None
    materials_shared: Optional[List[str]] = None
    samples_distributed: Optional[List[str]] = None
    hcp_sentiment: Optional[str] = None
    outcomes: Optional[str] = None
    follow_up_actions: Optional[List[str]] = None
    interaction_notes: Optional[str] = None


class InteractionResponse(BaseModel):
    id: int
    hcp_id: int
    interaction_type: str
    interaction_date: datetime
    attendees: List[str]
    topics_discussed: str
    materials_shared: List[str]
    samples_distributed: List[str]
    hcp_sentiment: str
    outcomes: Optional[str]
    follow_up_actions: List[str]
    ai_generated_summary: Optional[str]
    interaction_notes: Optional[str]
    created_at: datetime
    updated_at: datetime
    created_by: str

    class Config:
        from_attributes = True
