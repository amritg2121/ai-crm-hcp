from langgraph.graph import StateGraph, END
from typing import Dict, Any

def generate_action_node(state: Dict[str, Any]) -> Dict[str, Any]:
    notes = state.get("notes", "").lower()
    if "trial" in notes or "brochure" in notes:
        action = "Schedule follow-up call and send sample trial."
    else:
        action = "Send standard email follow-up."
        
    return {
        "follow_up_action": action,
        "status": "Generated"
    }

def create_followup_graph():
    workflow = StateGraph(dict)
    workflow.add_node("generate_actions", generate_action_node)
    workflow.set_entry_point("generate_actions")
    workflow.add_edge("generate_actions", END)
    return workflow.compile()