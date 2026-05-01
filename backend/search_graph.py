from langgraph.graph import StateGraph, END
from typing import TypedDict, List, Optional, Dict, Any

class SearchState(TypedDict):
    query: str
    filters: Dict[str, Any]
    results: List[Dict[str, Any]]
    error: Optional[str]

def search_database_node(state: SearchState) -> Dict[str, Any]:
    query = state.get("query", "").lower()
    mock_db = [
        {"id": 1, "hcpName": "Dr. Smith", "interactionType": "Meeting", "date": "2026-04-25", "topics": "Efficacy"},
        {"id": 2, "hcpName": "Dr. Doe", "interactionType": "Call", "date": "2026-04-28", "topics": "Safety"}
    ]
    filtered_results = [
        record for record in mock_db 
        if query in record["hcpName"].lower() or query in record["topics"].lower()
    ]
    return {"results": filtered_results, "error": None}

def create_search_graph():
    workflow = StateGraph(SearchState)
    workflow.add_node("search_db", search_database_node)
    workflow.set_entry_point("search_db")
    workflow.add_edge("search_db", END)
    return workflow.compile()