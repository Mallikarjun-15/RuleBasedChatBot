from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from chatbot import RuleBasedChatbot
import sys
import os

# Create Flask application instance
app = Flask(__name__, template_folder="templates", static_folder="static")

# Enable Cross-Origin Resource Sharing (CORS) for external clients
CORS(app)

# Initialize the Rule-Based Chatbot instance
chatbot = RuleBasedChatbot()

@app.route("/")
def home():
    """
    Route handler for serving the primary frontend interface.
    Renders templates/index.html.
    """
    return render_template("index.html")

@app.route("/chat", methods=["POST"])
def chat():
    """
    API endpoint to process user messages and retrieve chatbot responses.
    Expects a POST request with JSON payload: { "message": "user text here" }.
    Returns a JSON object: { "response": "chatbot response text" }.
    """
    # 1. Verify Request Content-Type is application/json
    if not request.is_json:
        return jsonify({
            "error": "Bad Request",
            "message": "Content-Type must be application/json"
        }), 400

    # 2. Extract JSON payload
    try:
        data = request.get_json()
    except Exception:
        return jsonify({
            "error": "Bad Request",
            "message": "Invalid JSON format"
        }), 400

    # 3. Retrieve 'message' string
    if data is None or "message" not in data:
        return jsonify({
            "error": "Bad Request",
            "message": "Missing required field 'message' in JSON payload"
        }), 400

    user_message = data.get("message")

    # 4. Handle non-string or blank payloads
    if user_message is None:
        return jsonify({
            "error": "Bad Request",
            "message": "'message' field cannot be null"
        }), 400

    # 5. Process through the chatbot engine
    try:
        bot_response = chatbot.get_response(user_message)
        # Return HTTP 200 with chatbot response
        return jsonify({
            "response": bot_response
        }), 200
    except Exception as e:
        # Handle unexpected exceptions gracefully
        app.logger.error(f"Error processing chatbot response: {e}")
        return jsonify({
            "error": "Internal Server Error",
            "message": "An unexpected error occurred while processing your message."
        }), 500

# Error Handler for 404 (Not Found)
@app.errorhandler(404)
def not_found_error(error):
    return jsonify({
        "error": "Not Found",
        "message": "The requested resource could not be found."
    }), 404

# Error Handler for 500 (Internal Server Error)
@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        "error": "Internal Server Error",
        "message": "An internal server error occurred."
    }), 500

if __name__ == "__main__":
    # Retrieve port from environment or default to 5000
    port = int(os.environ.get("PORT", 5000))
    print(f"Starting Rule-Based Chatbot Server on port {port}...")
    app.run(host="127.0.0.1", port=port, debug=True)
