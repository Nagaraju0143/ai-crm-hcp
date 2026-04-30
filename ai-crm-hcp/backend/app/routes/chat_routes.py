from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas import ChatRequest, ChatResponse
from app.agent import process_chat_message
import asyncio
import uuid

router = APIRouter(prefix="/api", tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
async def chat(
    request: ChatRequest,
    db: Session = Depends(get_db)
):
    """
    Process a chat message through the LangGraph agent.
    """
    session_id = request.session_id or str(uuid.uuid4())

    try:
        result = await process_chat_message(
            message=request.message,
            user_id=request.user_id,
            session_id=session_id,
            db_session=db,
        )

        return ChatResponse(
            response=result.get("response", ""),
            intent=result.get("intent", "unknown"),
            extracted_entities=result.get("extracted_entities", {}),
            tool_used=result.get("tool_used"),
            session_id=session_id,
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Chat processing error: {str(e)}"
        )
