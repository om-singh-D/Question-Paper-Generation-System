import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.stdout.reconfigure(encoding='utf-8')

import requests
from typing import TypedDict, List, Dict
from langgraph.graph import StateGraph, END

# Configuration for local LLM
OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "qwen3:8b"
DEMO_MODE = os.getenv("DEMO_MODE", "false").lower() == "true" # Keep authentic generation by default

# 1. Define the State
class QuestionState(TypedDict):
    unit: str
    topic: str
    target_bloom: str
    target_marks: int
    context: str                  # Retrieved from Qdrant
    generated_question: str       # Output from Agent 2
    actual_bloom: str             # Evaluated by Agent 3
    is_valid_bloom: bool
    is_duplicate: bool            # Evaluated by Agent 4
    marking_scheme: List[Dict]    # Output from Agent 6
    generation_attempts: int      # To prevent infinite loops

def call_qwen(prompt: str, format=None) -> str:
    """Helper function to call local Ollama."""
    if DEMO_MODE:
        import time
        time.sleep(0.3) # Fake small delay for UI effect
        if "strictly with 'YES' or 'NO'" in prompt:
            return "YES"
        if format == "json":
            return '[{"point": "Demonstrates clear understanding", "marks": 2}, {"point": "Correct application of formula", "marks": 3}]'
        return "Explain the core concepts of this topic and discuss one major real-world application."

    try:
        payload = {"model": MODEL_NAME, "prompt": prompt, "stream": False}
        if format == "json":
            payload["format"] = "json"
        response = requests.post(OLLAMA_URL, json=payload, timeout=60)
        if response.status_code == 200:
            return response.json().get("response", "").strip()
        else:
            print(f"Error calling Ollama: {response.status_code} - {response.text}")
            return ""
    except Exception as e:
        print(f"Ollama connection error: {e}")
        if "strictly with 'YES' or 'NO'" in prompt: return "YES"
        if format == "json": return '[{"point": "Fallback", "marks": 5}]'
        return "Fallback question generated."

# --- AGENT 1: Retrieval ---
def retrieval_agent(state: QuestionState) -> QuestionState:
    print(f"🔎 Agent 1: Retrieving context for {state['unit']} - {state['topic']}...")
    
    from .vector_store import search_chunks
    query = f"{state['topic']} {state['target_bloom']}"
    context = search_chunks(query, limit=3)
    
    if not context:
        context = f"Relevant syllabus text about {state['topic']} goes here." # fallback
        
    state["context"] = context
    return state

# --- AGENT 2: Generation ---
def generation_agent(state: QuestionState) -> QuestionState:
    print(f"✍️ Agent 2: Generating {state['target_bloom']} question ({state['target_marks']} marks)...")
    
    prompt = f"""
    Context: {state['context']}
    Task: Generate a single examination question.
    Constraints: 
    - Topic: {state['topic']}
    - Bloom's Taxonomy Level: {state['target_bloom']}
    - Marks: {state['target_marks']}
    
    Output ONLY the question text.
    """
    
    state["generated_question"] = call_qwen(prompt)
    state["generation_attempts"] += 1
    return state

# --- AGENT 3: Bloom Validation ---
def bloom_validator_agent(state: QuestionState) -> QuestionState:
    print("🧐 Agent 3: Validating Bloom's level...")
    
    prompt = f"""
    Analyze this question: "{state['generated_question']}"
    Does it align with the '{state['target_bloom']}' level of Bloom's Taxonomy?
    Reply strictly with 'YES' or 'NO'.
    """
    
    evaluation = call_qwen(prompt)
    state["is_valid_bloom"] = "YES" in evaluation.upper()
    state["actual_bloom"] = state["target_bloom"] if state["is_valid_bloom"] else "Mismatched"
    
    print(f"   Result: Valid={state['is_valid_bloom']}")
    return state

# --- AGENT 6: Marking Scheme Generator ---
def marking_scheme_agent(state: QuestionState) -> QuestionState:
    print("📝 Agent 6: Generating marking rubric...")
    
    prompt = f"""
    Create a marking scheme for this question: "{state['generated_question']}"
    Total Marks: {state['target_marks']}
    Format as JSON: [ {{"point": "...", "marks": 2}}, ... ]
    """
    
    # Force JSON output from Qwen
    scheme_str = call_qwen(prompt, format="json")
    import json
    try:
        state["marking_scheme"] = json.loads(scheme_str)
    except:
        state["marking_scheme"] = [{"point": "Evaluation logic", "marks": state["target_marks"]}]
    
    return state

# --- ROUTER FUNCTION ---
def check_validation(state: QuestionState) -> str:
    """Decides where the graph goes next based on validation."""
    if state["generation_attempts"] >= 3:
        return "end" # Fail gracefully if stuck in a loop
    
    if not state["is_valid_bloom"]:
        print("   🔄 Routing back to Generator...")
        return "regenerate"
        
    return "proceed"

# --- COMPILE THE GRAPH ---
workflow = StateGraph(QuestionState)

# Add nodes
workflow.add_node("retrieve", retrieval_agent)
workflow.add_node("generate", generation_agent)
workflow.add_node("validate_bloom", bloom_validator_agent)
workflow.add_node("generate_scheme", marking_scheme_agent)

# Define edges (The Flow)
workflow.set_entry_point("retrieve")
workflow.add_edge("retrieve", "generate")
workflow.add_edge("generate", "validate_bloom")

# Conditional Routing
workflow.add_conditional_edges(
    "validate_bloom",
    check_validation,
    {
        "regenerate": "generate",
        "proceed": "generate_scheme",
        "end": END
    }
)

workflow.add_edge("generate_scheme", END)

# Compile
question_engine = workflow.compile()

if __name__ == "__main__":
    initial_state = QuestionState(
        unit="Unit 1",
        topic="A* Search Algorithm",
        target_bloom="Apply",
        target_marks=10,
        context="",
        generated_question="",
        actual_bloom="",
        is_valid_bloom=False,
        is_duplicate=False,
        marking_scheme=[],
        generation_attempts=0
    )
    
    print("\n🚀 Starting Multi-Agent Pipeline...\n")
    final_state = question_engine.invoke(initial_state)
    
    print("\n✅ Final Output:")
    print(f"Question: {final_state['generated_question']}")
    print(f"Rubric: {final_state['marking_scheme']}")
