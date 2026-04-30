from typing import Any, TypedDict, Optional, List
import json
from datetime import datetime
from sqlalchemy.orm import Session


class LogInteractionInput(TypedDict):
    hcp_name: str
    interaction_type: str
    interaction_date: str
    attendees: List[str]
    topics_discussed: str
    materials_shared: List[str]
    samples_distributed: List[str]
    hcp_sentiment: str
    outcomes: Optional[str]
    follow_up_actions: List[str]
    user_id: str
    db_session: Session


def log_interaction_tool(input_data: LogInteractionInput) -> dict:
    """
    Log a new interaction with an HCP.
    Extracts entities, generates summary, and stores in database.
    """
    from app.models.interaction import Interaction as InteractionModel
    from app.models.hcp_profile import HCPProfile

    db_session = input_data.pop("db_session")

    hcp_name = input_data.get("hcp_name")
    user_id = input_data.get("user_id")

    try:
        hcp = db_session.query(HCPProfile).filter(HCPProfile.name == hcp_name).first()

        if not hcp:
            hcp = HCPProfile(
                name=hcp_name,
                specialization="Unknown",
                product_interest=[],
            )
            db_session.add(hcp)
            db_session.flush()

        interaction_date = datetime.fromisoformat(input_data.get("interaction_date", datetime.utcnow().isoformat()))

        interaction = InteractionModel(
            hcp_id=hcp.id,
            interaction_type=input_data.get("interaction_type"),
            interaction_date=interaction_date,
            attendees=input_data.get("attendees", []),
            topics_discussed=input_data.get("topics_discussed"),
            materials_shared=input_data.get("materials_shared", []),
            samples_distributed=input_data.get("samples_distributed", []),
            hcp_sentiment=input_data.get("hcp_sentiment"),
            outcomes=input_data.get("outcomes"),
            follow_up_actions=input_data.get("follow_up_actions", []),
            interaction_notes=input_data.get("topics_discussed"),
            created_by=user_id,
            ai_generated_summary=f"Interaction with {hcp_name} on {interaction_date.strftime('%Y-%m-%d %H:%M')} regarding {input_data.get('topics_discussed', 'general discussion')}. Topics: {', '.join([input_data.get('topics_discussed', 'N/A')])}"
        )

        db_session.add(interaction)

        hcp.interaction_history_count += 1
        hcp.last_interaction_date = interaction_date
        hcp.overall_sentiment = input_data.get("hcp_sentiment", "Neutral")

        db_session.commit()

        return {
            "status": "success",
            "interaction_id": interaction.id,
            "hcp_id": hcp.id,
            "hcp_name": hcp.name,
            "message": f"Interaction logged successfully with {hcp_name}",
            "summary": interaction.ai_generated_summary,
        }

    except Exception as e:
        db_session.rollback()
        return {
            "status": "error",
            "message": f"Failed to log interaction: {str(e)}",
        }


class EditInteractionInput(TypedDict):
    interaction_id: int
    updates: dict
    user_id: str
    db_session: Session


def edit_interaction_tool(input_data: EditInteractionInput) -> dict:
    """
    Edit an existing interaction and create audit log entry.
    """
    from app.models.interaction import Interaction as InteractionModel
    from app.models.audit_log import AuditLog
    import json

    db_session = input_data.pop("db_session")
    interaction_id = input_data.get("interaction_id")
    updates = input_data.get("updates", {})
    user_id = input_data.get("user_id")

    try:
        interaction = db_session.query(InteractionModel).filter(InteractionModel.id == interaction_id).first()

        if not interaction:
            return {
                "status": "error",
                "message": f"Interaction {interaction_id} not found",
            }

        old_values = {}
        changed_fields = []

        for field, new_value in updates.items():
            if hasattr(interaction, field):
                old_values[field] = getattr(interaction, field)
                setattr(interaction, field, new_value)
                changed_fields.append(field)

        interaction.last_modified_by = user_id

        audit_log = AuditLog(
            interaction_id=interaction_id,
            action="Updated",
            changed_fields=json.dumps(changed_fields),
            old_values=json.dumps(old_values),
            new_values=json.dumps(updates),
            modified_by=user_id,
        )

        db_session.add(audit_log)
        db_session.commit()

        return {
            "status": "success",
            "interaction_id": interaction_id,
            "message": f"Interaction {interaction_id} updated successfully",
            "changed_fields": changed_fields,
        }

    except Exception as e:
        db_session.rollback()
        return {
            "status": "error",
            "message": f"Failed to update interaction: {str(e)}",
        }


class HCPProfileLookupInput(TypedDict):
    hcp_name: Optional[str]
    hcp_id: Optional[int]
    db_session: Session


def hcp_profile_lookup_tool(input_data: HCPProfileLookupInput) -> dict:
    """
    Retrieve HCP profile and interaction history.
    """
    from app.models.hcp_profile import HCPProfile
    from app.models.interaction import Interaction as InteractionModel

    db_session = input_data.pop("db_session")
    hcp_name = input_data.get("hcp_name")
    hcp_id = input_data.get("hcp_id")

    try:
        if hcp_id:
            hcp = db_session.query(HCPProfile).filter(HCPProfile.id == hcp_id).first()
        elif hcp_name:
            hcp = db_session.query(HCPProfile).filter(HCPProfile.name == hcp_name).first()
        else:
            return {
                "status": "error",
                "message": "Either hcp_id or hcp_name must be provided",
            }

        if not hcp:
            return {
                "status": "error",
                "message": f"HCP not found",
            }

        interactions = db_session.query(InteractionModel).filter(InteractionModel.hcp_id == hcp.id).order_by(InteractionModel.interaction_date.desc()).limit(10).all()

        interactions_summary = [
            {
                "id": i.id,
                "date": i.interaction_date.isoformat(),
                "type": i.interaction_type,
                "sentiment": i.hcp_sentiment,
                "summary": i.ai_generated_summary,
            }
            for i in interactions
        ]

        return {
            "status": "success",
            "hcp": {
                "id": hcp.id,
                "name": hcp.name,
                "specialization": hcp.specialization,
                "institution": hcp.institution,
                "email": hcp.email,
                "phone": hcp.phone,
                "region": hcp.region,
                "product_interest": hcp.product_interest,
                "interaction_history_count": hcp.interaction_history_count,
                "last_interaction_date": hcp.last_interaction_date.isoformat() if hcp.last_interaction_date else None,
                "overall_sentiment": hcp.overall_sentiment,
                "profile_notes": hcp.profile_notes,
            },
            "recent_interactions": interactions_summary,
        }

    except Exception as e:
        return {
            "status": "error",
            "message": f"Failed to lookup HCP profile: {str(e)}",
        }


class FollowupRecommendationInput(TypedDict):
    hcp_id: int
    recent_sentiment: str
    topics_discussed: List[str]
    db_session: Session


def followup_recommendation_tool(input_data: FollowupRecommendationInput) -> dict:
    """
    Generate AI-driven follow-up recommendations based on HCP profile and sentiment.
    """
    from app.models.hcp_profile import HCPProfile
    from app.models.interaction import Interaction as InteractionModel

    db_session = input_data.pop("db_session")
    hcp_id = input_data.get("hcp_id")
    recent_sentiment = input_data.get("recent_sentiment", "Neutral")
    topics_discussed = input_data.get("topics_discussed", [])

    try:
        hcp = db_session.query(HCPProfile).filter(HCPProfile.id == hcp_id).first()

        if not hcp:
            return {
                "status": "error",
                "message": f"HCP {hcp_id} not found",
            }

        recommendations = []

        if recent_sentiment == "Positive":
            recommendations.append("Schedule follow-up meeting within 2 weeks to maintain momentum")
            recommendations.append("Send case study or white paper related to discussed topics")
            recommendations.append("Consider product trial or demonstration")

        elif recent_sentiment == "Neutral":
            recommendations.append("Follow up with additional information within 1 week")
            recommendations.append("Offer educational webinar or workshop")
            recommendations.append("Request feedback on initial interaction")

        else:
            recommendations.append("Allow 3-5 days before follow-up")
            recommendations.append("Identify and address concerns or objections")
            recommendations.append("Offer alternative solutions or approaches")

        if "Product" in topics_discussed or any("product" in topic.lower() for topic in topics_discussed):
            recommendations.append("Prepare product comparison or competitive analysis")

        if "Sample" in topics_discussed or any("sample" in topic.lower() for topic in topics_discussed):
            recommendations.append("Ensure samples are delivered as promised")
            recommendations.append("Schedule follow-up to discuss sample results")

        recent_interactions = db_session.query(InteractionModel).filter(InteractionModel.hcp_id == hcp_id).order_by(InteractionModel.interaction_date.desc()).limit(5).all()

        interaction_patterns = {
            "total_interactions": len(recent_interactions),
            "average_sentiment": "Positive" if recent_sentiment == "Positive" else "Neutral",
            "interaction_frequency": "Regular" if len(recent_interactions) >= 3 else "Infrequent",
        }

        return {
            "status": "success",
            "hcp_name": hcp.name,
            "hcp_id": hcp_id,
            "recommendations": recommendations,
            "interaction_patterns": interaction_patterns,
            "suggested_timeline": "7-14 days",
            "priority": "High" if recent_sentiment == "Positive" else "Medium",
        }

    except Exception as e:
        return {
            "status": "error",
            "message": f"Failed to generate recommendations: {str(e)}",
        }


class InteractionSearchInput(TypedDict):
    query: str
    search_type: str
    db_session: Session


def interaction_search_tool(input_data: InteractionSearchInput) -> dict:
    """
    Search interactions by doctor, product, or keywords.
    search_type: 'doctor', 'product', 'keyword'
    """
    from app.models.interaction import Interaction as InteractionModel
    from app.models.hcp_profile import HCPProfile
    from sqlalchemy import or_

    db_session = input_data.pop("db_session")
    query = input_data.get("query", "").lower()
    search_type = input_data.get("search_type", "keyword")

    try:
        results = []

        if search_type == "doctor":
            hcps = db_session.query(HCPProfile).filter(HCPProfile.name.ilike(f"%{query}%")).all()
            for hcp in hcps:
                interactions = db_session.query(InteractionModel).filter(InteractionModel.hcp_id == hcp.id).order_by(InteractionModel.interaction_date.desc()).all()
                for interaction in interactions:
                    results.append({
                        "id": interaction.id,
                        "hcp_name": hcp.name,
                        "interaction_type": interaction.interaction_type,
                        "date": interaction.interaction_date.isoformat(),
                        "sentiment": interaction.hcp_sentiment,
                        "summary": interaction.ai_generated_summary[:200] if interaction.ai_generated_summary else "",
                    })

        elif search_type == "product":
            interactions = db_session.query(InteractionModel).filter(
                or_(
                    InteractionModel.topics_discussed.ilike(f"%{query}%"),
                    InteractionModel.materials_shared.cast(str).ilike(f"%{query}%"),
                    InteractionModel.samples_distributed.cast(str).ilike(f"%{query}%"),
                )
            ).order_by(InteractionModel.interaction_date.desc()).all()

            for interaction in interactions:
                hcp = db_session.query(HCPProfile).filter(HCPProfile.id == interaction.hcp_id).first()
                results.append({
                    "id": interaction.id,
                    "hcp_name": hcp.name if hcp else "Unknown",
                    "interaction_type": interaction.interaction_type,
                    "date": interaction.interaction_date.isoformat(),
                    "sentiment": interaction.hcp_sentiment,
                    "summary": interaction.ai_generated_summary[:200] if interaction.ai_generated_summary else "",
                })

        else:
            interactions = db_session.query(InteractionModel).filter(
                or_(
                    InteractionModel.topics_discussed.ilike(f"%{query}%"),
                    InteractionModel.outcomes.ilike(f"%{query}%"),
                    InteractionModel.interaction_notes.ilike(f"%{query}%"),
                )
            ).order_by(InteractionModel.interaction_date.desc()).limit(20).all()

            for interaction in interactions:
                hcp = db_session.query(HCPProfile).filter(HCPProfile.id == interaction.hcp_id).first()
                results.append({
                    "id": interaction.id,
                    "hcp_name": hcp.name if hcp else "Unknown",
                    "interaction_type": interaction.interaction_type,
                    "date": interaction.interaction_date.isoformat(),
                    "sentiment": interaction.hcp_sentiment,
                    "summary": interaction.ai_generated_summary[:200] if interaction.ai_generated_summary else "",
                })

        return {
            "status": "success",
            "search_query": query,
            "search_type": search_type,
            "results_count": len(results),
            "results": results[:50],
        }

    except Exception as e:
        return {
            "status": "error",
            "message": f"Search failed: {str(e)}",
        }
