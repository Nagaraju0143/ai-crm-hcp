from sqlalchemy import Column, Integer, String, DateTime, Text, Numeric, ForeignKey, JSON
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()


class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcp_profiles.id"), nullable=False)
    interaction_type = Column(String(100), nullable=False)
    interaction_date = Column(DateTime, nullable=False)
    attendees = Column(JSON, default=list)
    topics_discussed = Column(Text, nullable=False)
    materials_shared = Column(JSON, default=list)
    samples_distributed = Column(JSON, default=list)
    hcp_sentiment = Column(String(50), nullable=False)  # Positive, Neutral, Negative
    outcomes = Column(Text, nullable=True)
    follow_up_actions = Column(JSON, default=list)
    ai_generated_summary = Column(Text, nullable=True)
    interaction_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    created_by = Column(String(100), nullable=False)
    last_modified_by = Column(String(100), nullable=True)
