from pydantic import BaseModel
from typing import Optional, List


class ChatRequest(BaseModel):
    message: str
    user_id: str
    session_id: Optional[str] = None


class ChatResponse(BaseModel):
    response: str
    intent: str
    extracted_entities: dict
    tool_used: Optional[str] = None
    session_id: str
