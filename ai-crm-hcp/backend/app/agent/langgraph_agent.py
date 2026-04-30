import os
import json
from typing import Any, Dict, List, Optional
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from typing_extensions import TypedDict
from langchain_core.messages import HumanMessage, AIMessage
from sqlalchemy.orm import Session


class AgentState(TypedDict):
    messages: List[Any]
    extracted_entities: Dict[str, Any]
    current_intent: str
    tool_to_use: Optional[str]
    tool_input: Optional[Dict[str, Any]]
    final_response: Optional[str]
    db_session: Optional[Session]


def initialize_llm():
    """Initialize Groq LLM with gemma2-9b-it model."""
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise ValueError("GROQ_API_KEY environment variable not set")

    return ChatGroq(
        model="gemma2-9b-it",
        temperature=0.3,
        api_key=api_key,
    )


INTENT_CLASSIFICATION_PROMPT = """
You are an AI assistant for a Healthcare CRM system. Classify the user's intent and extract relevant entities.

User message: {message}

Classify the intent into ONE of these categories:
1. "log_interaction" - User wants to log a new interaction
2. "edit_interaction" - User wants to update an existing interaction
3. "lookup_hcp" - User wants to search for HCP profile or history
4. "followup_recommendation" - User wants follow-up recommendations
5. "search_interaction" - User wants to search interactions

Return ONLY a JSON object with no additional text:
{{
    "intent": "<classified intent>",
    "entities": {{
        "hcp_name": "<HCP name if mentioned, or null>",
        "doctor_name": "<alternative doctor reference if mentioned, or null>",
        "interaction_type": "<type if mentioned, or null>",
        "product_mentioned": "<product name if mentioned, or null>",
        "search_query": "<search query if applicable, or null>",
        "interaction_id": "<ID if mentioned, or null>",
        "sentiment": "<sentiment if explicitly stated, or null>",
        "date_mentioned": "<date if mentioned, or null>"
    }},
    "confidence": <0.0 to 1.0>
}}
"""

ENTITY_EXTRACTION_PROMPT = """
Extract structured information from the user's interaction description.

User input: {message}

Extract and return ONLY a JSON object with these fields:
{{
    "hcp_name": "<healthcare provider name>",
    "interaction_type": "<type of interaction>",
    "interaction_date": "<ISO date-time or 'now'>",
    "attendees": [<list of attendee names>],
    "topics_discussed": "<comma-separated topics or main content>",
    "materials_shared": [<list of materials>],
    "samples_distributed": [<list of samples>],
    "hcp_sentiment": "<Positive|Neutral|Negative>",
    "outcomes": "<key outcomes or null>",
    "follow_up_actions": [<list of follow-up actions>]
}}
"""

SUMMARIZATION_PROMPT = """
Create a professional summary of this healthcare interaction:

HCP Name: {hcp_name}
Interaction Type: {interaction_type}
Date: {date}
Topics: {topics}
Materials: {materials}
Sentiment: {sentiment}
Outcomes: {outcomes}

Provide a concise 2-3 sentence professional summary.
"""


def classify_intent_node(state: AgentState) -> AgentState:
    """Classify the user's intent from the message."""
    llm = initialize_llm()

    last_message = state["messages"][-1].content if state["messages"] else ""

    prompt = INTENT_CLASSIFICATION_PROMPT.format(message=last_message)

    response = llm.invoke([HumanMessage(content=prompt)])
    response_text = response.content

    try:
        json_start = response_text.find("{")
        json_end = response_text.rfind("}") + 1
        if json_start >= 0 and json_end > json_start:
            json_str = response_text[json_start:json_end]
            classification = json.loads(json_str)
        else:
            classification = {
                "intent": "log_interaction",
                "entities": {},
                "confidence": 0.5,
            }
    except json.JSONDecodeError:
        classification = {
            "intent": "log_interaction",
            "entities": {},
            "confidence": 0.5,
        }

    state["current_intent"] = classification.get("intent", "log_interaction")
    state["extracted_entities"] = classification.get("entities", {})

    return state


def extract_entities_node(state: AgentState) -> AgentState:
    """Extract structured entities from the message."""
    if state["current_intent"] == "log_interaction":
        llm = initialize_llm()

        last_message = state["messages"][-1].content if state["messages"] else ""
        prompt = ENTITY_EXTRACTION_PROMPT.format(message=last_message)

        response = llm.invoke([HumanMessage(content=prompt)])
        response_text = response.content

        try:
            json_start = response_text.find("{")
            json_end = response_text.rfind("}") + 1
            if json_start >= 0 and json_end > json_start:
                json_str = response_text[json_start:json_end]
                extracted = json.loads(json_str)
                state["extracted_entities"].update(extracted)
        except json.JSONDecodeError:
            pass

    return state


def route_to_tool_node(state: AgentState) -> AgentState:
    """Route intent to appropriate tool."""
    intent = state["current_intent"]
    entities = state["extracted_entities"]

    if intent == "log_interaction":
        state["tool_to_use"] = "log_interaction"
        state["tool_input"] = {
            "hcp_name": entities.get("hcp_name") or entities.get("doctor_name") or "Unknown",
            "interaction_type": entities.get("interaction_type", "General Meeting"),
            "interaction_date": entities.get("interaction_date", ""),
            "attendees": entities.get("attendees", []),
            "topics_discussed": entities.get("topics_discussed", ""),
            "materials_shared": entities.get("materials_shared", []),
            "samples_distributed": entities.get("samples_distributed", []),
            "hcp_sentiment": entities.get("sentiment", "Neutral"),
            "outcomes": entities.get("outcomes"),
            "follow_up_actions": entities.get("follow_up_actions", []),
        }

    elif intent == "edit_interaction":
        state["tool_to_use"] = "edit_interaction"
        state["tool_input"] = {
            "interaction_id": entities.get("interaction_id"),
            "updates": {k: v for k, v in entities.items() if k not in ["interaction_id"]},
        }

    elif intent == "lookup_hcp":
        state["tool_to_use"] = "hcp_profile_lookup"
        state["tool_input"] = {
            "hcp_name": entities.get("hcp_name") or entities.get("doctor_name"),
            "hcp_id": entities.get("interaction_id"),
        }

    elif intent == "followup_recommendation":
        state["tool_to_use"] = "followup_recommendation"
        state["tool_input"] = {
            "hcp_id": entities.get("interaction_id"),
            "recent_sentiment": entities.get("sentiment", "Neutral"),
            "topics_discussed": [entities.get("product_mentioned")] if entities.get("product_mentioned") else [],
        }

    elif intent == "search_interaction":
        state["tool_to_use"] = "interaction_search"
        state["tool_input"] = {
            "query": entities.get("search_query") or entities.get("hcp_name") or entities.get("product_mentioned") or "",
            "search_type": "doctor" if entities.get("hcp_name") else "product" if entities.get("product_mentioned") else "keyword",
        }

    return state


def execute_tool_node(state: AgentState) -> AgentState:
    """Execute the selected tool."""
    from app.tools import (
        log_interaction_tool,
        edit_interaction_tool,
        hcp_profile_lookup_tool,
        followup_recommendation_tool,
        interaction_search_tool,
    )

    tool_name = state["tool_to_use"]
    tool_input = state["tool_input"] or {}

    if state["db_session"]:
        tool_input["db_session"] = state["db_session"]
        tool_input["user_id"] = tool_input.get("user_id", "system_user")

    result = None

    try:
        if tool_name == "log_interaction":
            result = log_interaction_tool(tool_input)
        elif tool_name == "edit_interaction":
            result = edit_interaction_tool(tool_input)
        elif tool_name == "hcp_profile_lookup":
            result = hcp_profile_lookup_tool(tool_input)
        elif tool_name == "followup_recommendation":
            result = followup_recommendation_tool(tool_input)
        elif tool_name == "interaction_search":
            result = interaction_search_tool(tool_input)
    except Exception as e:
        result = {
            "status": "error",
            "message": f"Tool execution error: {str(e)}",
        }

    state["final_response"] = json.dumps(result, indent=2, default=str)
    state["messages"].append(AIMessage(content=state["final_response"]))

    return state


def create_agent_graph():
    """Create the LangGraph state machine."""
    workflow = StateGraph(AgentState)

    workflow.add_node("classify_intent", classify_intent_node)
    workflow.add_node("extract_entities", extract_entities_node)
    workflow.add_node("route_to_tool", route_to_tool_node)
    workflow.add_node("execute_tool", execute_tool_node)

    workflow.set_entry_point("classify_intent")

    workflow.add_edge("classify_intent", "extract_entities")
    workflow.add_edge("extract_entities", "route_to_tool")
    workflow.add_edge("route_to_tool", "execute_tool")
    workflow.add_edge("execute_tool", END)

    return workflow.compile()


async def process_chat_message(
    message: str,
    user_id: str,
    session_id: str,
    db_session: Session,
) -> Dict[str, Any]:
    """
    Process a chat message through the agent pipeline.
    """
    agent = create_agent_graph()

    initial_state = {
        "messages": [HumanMessage(content=message)],
        "extracted_entities": {},
        "current_intent": "log_interaction",
        "tool_to_use": None,
        "tool_input": None,
        "final_response": None,
        "db_session": db_session,
    }

    result = agent.invoke(initial_state)

    return {
        "response": result.get("final_response", "No response generated"),
        "intent": result.get("current_intent", "unknown"),
        "extracted_entities": result.get("extracted_entities", {}),
        "tool_used": result.get("tool_to_use"),
        "session_id": session_id,
    }
