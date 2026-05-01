from langgraph.graph import StateGraph, END
from typing import Dict, Any

class SummaryState(TypedDict):
    interaction_data: Dict[str, Any]
    summary: str
    sentiment: str

def summarize_node(state: Dict[str, Any]) -> Dict[str, Any]:
    data = state.get("interaction_data", {})
    topics = data.get("topicsDiscussed", "No topics")
    materials = data.get("materialsShared", "No materials")
    
    summary_text = f"The interaction involved discussing {topics}. Shared the following materials: {materials}."
    sentiment = data.get("sentiment", "Neutral")
    
    return {
        "summary": summary_text,
        "sentiment": sentiment
    }

def create_summary_graph():
    workflow = StateGraph(dict)
    workflow.add_node("summarize", summarize_node)
    workflow.set_entry_point("summarize")
    workflow.add_edge("summarize", END)
    return workflow.compile()