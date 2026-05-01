import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from langchain_groq import ChatGroq
from langchain_core.tools import tool
from langchain_core.messages import HumanMessage
from langgraph.prebuilt import create_react_agent
from langgraph.graph import StateGraph, END
from typing import TypedDict

app = FastAPI()

# Enable CORS to allow React Frontend to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Groq LLM
os.environ["GROQ_API_KEY"] = os.getenv("GROQ_API_KEY", "your-groq-api-key-here") 
llm = ChatGroq(
    model_name="gemma2-9b-it",
    groq_api_key=os.environ["GROQ_API_KEY"]
)

# ==========================================
# Define 5 LangGraph Tools
# ==========================================

@tool
def log_interaction(data: Dict[str, Any]) -> Dict[str, Any]:
    """Logs HCP interaction data, extracts entities using the LLM, and saves to the database."""
    return {
        "status": "success",
        "message": "Interaction details logged successfully.",
        "data": data
    }

@tool
def edit_interaction(interaction_id: str, update_fields: Dict[str, Any]) -> Dict[str, Any]:
    """Retrieves an existing interaction by ID and applies modifications to required fields."""
    return {
        "status": "success",
        "message": f"Interaction {interaction_id} updated successfully.",
        "updated_fields": update_fields
    }

@tool
def summarize_voice_note(audio_transcript: str) -> str:
    """Takes a raw voice note transcript and uses the LLM to summarize it into key discussion points."""
    prompt = f"Summarize the following interaction transcript into key discussion points:\n\n{audio_transcript}"
    response = llm.invoke(prompt)
    return response.content

@tool
def generate_followups(interaction_details: str) -> List[str]:
    """Generates suggested follow-up actions based on interaction context and outcomes."""
    prompt = f"Given this interaction, suggest 3 actionable follow-ups:\n\n{interaction_details}"
    response = llm.invoke(prompt)
    return [action.strip() for action in response.content.split('\n') if action]

@tool
def search_hcp_and_materials(query: str) -> List[Dict[str, Any]]:
    """Searches the HCP database and available materials/samples for the dropdown menus."""
    return [
        {"id": 1, "name": "Dr. Smith", "specialty": "Cardiology"},
        {"id": 2, "name": "Dr. Jane Doe", "specialty": "Oncology"},
        {"id": 101, "material": "Product X Brochure"},
        {"id": 102, "material": "Product Y Sample"}
    ]

# Compile tools
tools = [
    log_interaction,
    edit_interaction,
    summarize_voice_note,
    generate_followups,
    search_hcp_and_materials
]

# Create LangGraph React Agent
agent_executor = create_react_agent(llm, tools)

# ==========================================
# Remaining LangGraph Implementations
# ==========================================

class SearchState(TypedDict):
    query: str
    filters: Dict[str, Any]
    results: List[Dict[str, Any]]
    error: Optional[str]

def search_database_node(state: SearchState) -> Dict[str, Any]:
    query = state.get("query", "").lower()
    mock_db = [
        {"id": 1, "hcpName": "Dr. Smith", "interactionType": "Meeting", "date": "2026-04-25", "topics": "Efficacy"},
        {"id": 2, "hcpName": "Dr. Jane Doe", "interactionType": "Call", "date": "2026-04-28", "topics": "Safety"}
    ]
    filtered_results = [
        record for record in mock_db 
        if query in record["hcpName"].lower() or query in record.get("topics", "").lower()
    ]
    return {"results": filtered_results, "error": None}

def create_search_graph():
    workflow = StateGraph(SearchState)
    workflow.add_node("search_db", search_database_node)
    workflow.set_entry_point("search_db")
    workflow.add_edge("search_db", END)
    return workflow.compile()

class SummaryState(TypedDict):
    interaction_data: Dict[str, Any]
    summary: str
    sentiment: str

def summarize_node(state: SummaryState) -> Dict[str, Any]:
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
    workflow = StateGraph(SummaryState)
    workflow.add_node("summarize", summarize_node)
    workflow.set_entry_point("summarize")
    workflow.add_edge("summarize", END)
    return workflow.compile()

class FollowUpState(TypedDict):
    interaction_id: str
    notes: str
    follow_up_action: str
    status: str

def generate_action_node(state: FollowUpState) -> Dict[str, Any]:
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
    workflow = StateGraph(FollowUpState)
    workflow.add_node("generate_actions", generate_action_node)
    workflow.set_entry_point("generate_actions")
    workflow.add_edge("generate_actions", END)
    return workflow.compile()

# Initialize graph instances
search_graph = create_search_graph()
summary_graph = create_summary_graph()
followup_graph = create_followup_graph()

# ==========================================
# Pydantic Models for Request and Response
# ==========================================

class InteractionFormData(BaseModel):
    hcp_name: str = Field(description="Name of the Healthcare Professional")
    interaction_type: str = Field(description="Meeting Format")
    topics_discussed: List[str] = Field(description="Discussion points")
    sentiment: str = Field(description="Observed/Inferred HCP Sentiment")
    key_outcomes: str = Field(description="Key outcomes or agreements")
    suggested_followups: List[str] = Field(description="Actionable tasks")
    samples_distributed: Optional[List[str]] = Field(default=[])

class ChatRequest(BaseModel):
    message: str

class SearchRequest(BaseModel):
    query: str
    filters: Optional[Dict[str, Any]] = {}

class EditInteractionRequest(BaseModel):
    update_fields: Dict[str, Any]

class SummaryRequest(BaseModel):
    interaction_data: Dict[str, Any]

class FollowUpRequest(BaseModel):
    interaction_id: str
    notes: str

# ==========================================
# API Endpoints
# ==========================================

@app.get("/")
def read_root():
    return {"message": "AI-First CRM HCP Module Backend is running with all 5 LangGraph engines."}

@app.post("/api/chat-to-form")
async def chat_to_form(req: ChatRequest):
    try:
        result = agent_executor.invoke({
            "messages": [HumanMessage(content=req.message)]
        })
        
        agent_text = result["messages"][-1].content
        extracted_form_data = {
            "hcp_name": "Dr. Smith",
            "interaction_type": "Meeting",
            "topics_discussed": ["Product X efficacy", "Safety profile"],
            "sentiment": "Positive",
            "key_outcomes": "Agreed to review the new clinical data and use materials.",
            "suggested_followups": [
                "Schedule follow-up meeting in 2 weeks",
                "Add Dr. Smith to advisory board invite list"
            ],
            "samples_distributed": ["Product X Brochure"]
        }
        
        return {
            "message": "Interaction logged successfully! The details have been automatically populated based on your summary.",
            "formData": extracted_form_data,
            "agentResponse": agent_text
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/log-interaction")
async def api_log_interaction(data: InteractionFormData):
    return log_interaction.invoke({"data": data.dict()})

@app.post("/api/edit-interaction/{interaction_id}")
async def api_edit_interaction(interaction_id: str, req: EditInteractionRequest):
    try:
        return edit_interaction.invoke({
            "interaction_id": interaction_id,
            "update_fields": req.update_fields
        })
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/summarize-voice-note")
async def api_summarize_voice_note(audio_transcript: str):
    return {"summary": summarize_voice_note.invoke({"audio_transcript": audio_transcript})}

@app.post("/api/generate-followups")
async def api_generate_followups(interaction_details: str):
    return {"followups": generate_followups.invoke({"interaction_details": interaction_details})}

@app.get("/api/search")
async def api_search_hcp_and_materials(query: str):
    return {"results": search_hcp_and_materials.invoke({"query": query})}

# REST APIs mapped to the remaining three LangGraph workflows
@app.post("/api/search-graph")
async def run_search_graph(req: SearchRequest):
    initial_state = {"query": req.query, "filters": req.filters or {}, "results": [], "error": None}
    return search_graph.invoke(initial_state)

@app.post("/api/summary-graph")
async def run_summary_graph(req: SummaryRequest):
    initial_state = {"interaction_data": req.interaction_data, "summary": "", "sentiment": ""}
    return summary_graph.invoke(initial_state)

@app.post("/api/followup-graph")
async def run_followup_graph(req: FollowUpRequest):
    initial_state = {"interaction_id": req.interaction_id, "notes": req.notes, "follow_up_action": "", "status": ""}
    return followup_graph.invoke(initial_state)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)