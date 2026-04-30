from app.database import SessionLocal, engine
from app.models.interaction import Interaction, Base as InteractionBase
from app.models.hcp_profile import HCPProfile, Base as HCPBase
from app.models.audit_log import AuditLog, Base as AuditBase
from sqlalchemy import event
from datetime import datetime, timedelta
import random

Base = InteractionBase

Base.metadata.create_all(bind=engine)


def create_sample_data():
    """Create sample data for testing."""
    db = SessionLocal()

    hcp_names = [
        "Dr. Sarah Johnson",
        "Dr. Michael Chen",
        "Dr. Patricia Williams",
        "Dr. Robert Davis",
        "Dr. Emily Martinez",
    ]
    specializations = [
        "Cardiology",
        "Oncology",
        "Neurology",
        "Orthopedics",
        "Gastroenterology",
    ]
    institutions = [
        "Johns Hopkins Hospital",
        "Mayo Clinic",
        "Cleveland Clinic",
        "Stanford Medical Center",
        "Massachusetts General Hospital",
    ]
    products = [
        "MediTech Pro",
        "CardioFlow",
        "NeuroSync",
        "OrthoRepair",
        "DigestCare",
    ]
    topics = [
        "Product efficacy",
        "Clinical trial results",
        "Dosage optimization",
        "Patient outcomes",
        "Cost-benefit analysis",
    ]

    try:
        existing_hcps = db.query(HCPProfile).count()
        if existing_hcps > 0:
            print("Sample data already exists. Skipping.")
            return

        for i, name in enumerate(hcp_names):
            hcp = HCPProfile(
                name=name,
                specialization=specializations[i % len(specializations)],
                institution=institutions[i % len(institutions)],
                email=f"dr.{name.split()[-1].lower()}@hospital.com",
                phone=f"+1-555-{random.randint(1000, 9999)}",
                region=random.choice(["North", "South", "East", "West", "Central"]),
                product_interest=random.sample(products, k=random.randint(1, 3)),
                profile_notes=f"Key opinion leader in {specializations[i % len(specializations)]}",
            )
            db.add(hcp)
            db.flush()

            for j in range(random.randint(2, 5)):
                interaction_date = datetime.utcnow() - timedelta(days=random.randint(1, 60))
                interaction = Interaction(
                    hcp_id=hcp.id,
                    interaction_type=random.choice([
                        "Virtual Meeting",
                        "In-Person Meeting",
                        "Conference",
                        "Email",
                        "Phone Call"
                    ]),
                    interaction_date=interaction_date,
                    attendees=[name, f"Rep_{random.randint(1, 5)}"],
                    topics_discussed=", ".join(random.sample(topics, k=random.randint(1, 3))),
                    materials_shared=random.sample(products, k=random.randint(0, 2)),
                    samples_distributed=random.sample(
                        [f"Sample_{p}" for p in products],
                        k=random.randint(0, 2)
                    ),
                    hcp_sentiment=random.choice(["Positive", "Neutral", "Negative"]),
                    outcomes=f"Discussed potential adoption of {random.choice(products)}",
                    follow_up_actions=["Send additional materials", "Schedule follow-up call", "Share case study"],
                    created_by="demo_user",
                    ai_generated_summary=f"Meeting with {name} to discuss clinical applications of medical products.",
                )
                db.add(interaction)

            hcp.interaction_history_count = random.randint(2, 5)
            hcp.last_interaction_date = datetime.utcnow() - timedelta(days=random.randint(1, 30))
            hcp.overall_sentiment = random.choice(["Positive", "Neutral", "Negative"])

        db.commit()
        print("Sample data created successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error creating sample data: {str(e)}")
    finally:
        db.close()


if __name__ == "__main__":
    create_sample_data()
