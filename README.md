# Rule-Based Chatbot with Predefined Responses

A professional, premium-grade Full-Stack Rule-Based Chatbot web application designed with a ChatGPT-style modern responsive interface. Built using **Python/Flask** on the backend and **Bootstrap 5, Vanilla CSS, and JavaScript** on the frontend.

---

## 🎯 Objectives
- Build an intelligent, instant-response chatbot using **Regular Expressions (pattern matching)** and condition-action rules.
- Demonstrate separation of concerns by dynamically loading bot configurations and replies from a **JSON repository** rather than hardcoding.
- Deliver a feature-rich, high-performance UI utilizing local browser capabilities like **LocalStorage cache**, **Web Speech Dictation**, **Speech Synthesis**, and **PDF Generation**.

---

## 🚀 Key Features

### Frontend Features
- **ChatGPT-like Layout**: Left dashboard sidebar tracking session info; clean chat container in the center with auto-scroll.
- **Glassmorphism Theme Controls**: Light Mode & Dark Mode toggles persistent across browser refreshes.
- **Speech Recognition (Voice Input)**: Utilizes browser Web Speech API for real-time dictation input.
- **Text-to-Speech (Synthesis)**: Bot replies are spoken back using custom voice accent selections from the settings dashboard.
- **Download History as PDF**: Direct compilation and layout formatting of chat logs using `jsPDF` for desktop downloading.
- **Quick-Start Query Prompts**: Quick tags overlay to test sample intents in one click.
- **Typing Indicator**: Animated wave indicators mimicking a live typing agent.
- **Live Statistics Dashboard**: Tracks total message count, user/bot message ratio, and active session timer.
- **Emoji Keyboard**: Slide-up picker overlay to inject emojis into inputs.
- **Mobile Responsive Design**: Collapsible slide-over settings sidebar optimized for phones and tablets.

### Backend Features
- **Dynamic Rules Engine**: Parses matching intent regex keys defined in `responses.json`.
- **Advanced Text Processing**: Removes extra spaces, normalizes cases, and performs validation.
- **Dynamic Replacements**: Computes current system dates and times dynamically before returning JSON responses.
- **Comprehensive API validation**: Gracefully handles missing properties, non-JSON formats, and prints detailed log error traces.
- **CORS Enabled**: Configured via `flask-cors` to allow connectivity from any local/remote port setup.

---

## 📂 Project Directory Structure

```text
RuleBasedChatBot/
│
├── app.py               # Flask application server and REST endpoints
├── chatbot.py           # Core Rule-Based Chatbot engine class
├── responses.json       # Database containing intent regex mappings and replies
├── requirements.txt     # Python packaging dependencies list
├── README.md            # Execution and documentation guide
│
├── templates/
│     └── index.html     # HTML page structure & Bootstrap template
│
└── static/
      ├── css/
      │      style.css   # Theme styling, animations, and typography rules
      ├── js/
      │      script.js   # Dynamic events, Fetch API, storage, and Speech integrations
      └── images/
             chatbot.png # Custom bot avatar icon
```

---

## 💻 Technical Stack
- **Frontend**: HTML5, CSS3, JavaScript (ES6), Bootstrap 5, FontAwesome, jsPDF
- **Backend**: Python 3.x, Flask, Flask-CORS, Regular Expressions (`re` module)
- **Caching**: HTML5 Web Storage (LocalStorage)

---

## 🛠️ Installation Guide

### 1. Prerequisites
- Python 3.8+ installed on your system.
- An internet connection (for Bootstrap, FontAwesome, and jsPDF CDN files).

### 2. Download and Extract
Ensure you are in the project folder:
```bash
cd RuleBasedChatBot
```

### 3. Install Dependencies
Install all required libraries using pip:
```bash
pip install -r requirements.txt
```

---

## 🏃 How to Run the Application

Start the Flask development server:
```bash
python app.py
```

By default, Flask will run the web app on `http://127.0.0.1:5000/`.

Open your web browser and navigate to:
```text
http://127.0.0.1:5000/
```

---

## 🔌 API Documentation

### POST `/chat`
Exposes the query parser engine.

#### Request Headers
- `Content-Type: application/json`

#### Request Body
```json
{
  "message": "Hello RuleBot"
}
```

#### Response Body (200 OK)
```json
{
  "response": "Hello! Welcome to the Rule-Based Chatbot. How can I help you today?"
}
```

#### Response Body (400 Bad Request)
```json
{
  "error": "Bad Request",
  "message": "Missing required field 'message' in JSON payload"
}
```

---

## 📸 Screenshots Section
*Note: Run the app locally to inspect full layout animations and Dark Mode designs.*

---

## 🔮 Future Enhancements
- **SQL Database Integration**: Swap LocalStorage history caching for PostgreSQL/MySQL histories.
- **Custom Admin Panel**: Add a GUI dashboard to edit `responses.json` rules directly in-browser.
- **Contextual Memory**: Keep state variables across message rounds using session memory rules.
