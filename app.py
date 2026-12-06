import os
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv
from google import genai

load_dotenv()

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 32 * 1024  # Limit request size to 32 KB

MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
API_KEY = os.getenv("GEMINI_API_KEY", "").strip()

PROMPT_TEMPLATES = {
    "chat": "You are a helpful, patient study assistant. Explain accurately and clearly. Use simple language and examples when useful.",
    "summarize": "Summarize the supplied study material. Keep the important ideas, definitions, and facts. Use a clear heading and concise bullet points.",
    "quiz": "Create 5 multiple-choice questions from the supplied topic or notes. Give four options per question, mark the correct answer, and briefly explain why it is correct.",
    "explain": "Teach the supplied topic to a beginner. Start with a simple definition, explain step by step, and include a practical example and a short recap."
}

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/generate", methods=["POST"])
def generate():
    data = request.get_json(silent=True) or {}
    prompt = data.get("prompt", "")
    mode = data.get("mode", "chat")

    if not isinstance(prompt, str):
        return jsonify(error="Please enter text in the prompt box."), 400

    prompt = prompt.strip()
    if not prompt:
        return jsonify(error="Your prompt is empty. Type a question or paste some notes first."), 400
    if len(prompt) > 5000:
        return jsonify(error="Please keep your input under 5,000 characters."), 400
    if mode not in PROMPT_TEMPLATES:
        return jsonify(error="Please choose a valid study tool."), 400
    if not API_KEY:
        return jsonify(error="The API key is not configured. Add GEMINI_API_KEY to your .env file, then restart the server."), 503

    try:
        client = genai.Client(api_key=API_KEY)
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=prompt,
            config={
    "system_instruction": PROMPT_TEMPLATES[mode],
    "temperature": 0.4,
    "max_output_tokens": 1200,
    "thinking_config": {
        "thinking_level": "minimal"
    }
}
        )
        answer = (response.text or "").strip()
        if not answer:
            return jsonify(error="The AI returned an empty response. Please try a more specific prompt."), 502
        return jsonify(answer=answer)
    except Exception as e:
        print("AI ERROR:", repr(e), flush=True)
        return jsonify(error=f"AI Error: {str(e)}"), 502

@app.errorhandler(413)
def too_large(_error):
    return jsonify(error="The request is too large. Please shorten your notes."), 413

if __name__ == "__main__":
    app.run(debug=True)
