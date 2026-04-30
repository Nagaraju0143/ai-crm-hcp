from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class HCPProfileCreate(BaseModel):
    name: str
    specialization: str
    institution: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    region: Optional[str] = None
    product_interest: Optional[List[str]] = []
    profile_notes: Optional[str] = None


class HCPProfileResponse(BaseModel):
    id: int
    name: str
    specialization: str
    institution: Optional[str]
    email: Optional[str]
    phone: Optional[str]
    region: Optional[str]
    product_interest: List[str]
    interaction_history_count: int
    last_interaction_date: Optional[datetime]
    overall_sentiment: str
    profile_notes: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
