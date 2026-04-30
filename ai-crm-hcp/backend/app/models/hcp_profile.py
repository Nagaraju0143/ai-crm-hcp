from sqlalchemy import Column, Integer, String, DateTime, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime

Base = declarative_base()


class HCPProfile(Base):
    __tablename__ = "hcp_profiles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, unique=True, index=True)
    specialization = Column(String(255), nullable=False)
    institution = Column(String(255), nullable=True)
    email = Column(String(255), nullable=True, unique=True)
    phone = Column(String(20), nullable=True)
    region = Column(String(100), nullable=True)
    product_interest = Column(JSON, default=list)
    interaction_history_count = Column(Integer, default=0)
    last_interaction_date = Column(DateTime, nullable=True)
    overall_sentiment = Column(String(50), default="Neutral")  # Positive, Neutral, Negative
    profile_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
