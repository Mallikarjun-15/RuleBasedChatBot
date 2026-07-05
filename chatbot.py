import json
import re
import random
from datetime import datetime
import os

class RuleBasedChatbot:
    def __init__(self, responses_file="responses.json"):
        """
        Initializes the chatbot with the responses file path.
        Loads the rule patterns and responses from the JSON file.
        """
        self.responses_file = responses_file
        self.rules = []
        self.load_responses()

    def load_responses(self):
        """
        Loads rules and responses dynamically from responses.json.
        """
        # Ensure the file exists before attempting to read it
        if not os.path.exists(self.responses_file):
            print(f"Error: {self.responses_file} not found. Operating with empty rules.")
            self.rules = []
            return

        try:
            with open(self.responses_file, "r", encoding="utf-8") as f:
                data = json.load(f)
                self.rules = data.get("rules", [])
                print(f"Successfully loaded {len(self.rules)} rules from {self.responses_file}.")
        except json.JSONDecodeError as jde:
            print(f"JSON Parse Error: Failed to load {self.responses_file}: {jde}")
            self.rules = []
        except Exception as e:
            print(f"Unexpected error loading responses: {e}")
            self.rules = []

    def clean_message(self, message):
        """
        Cleans the input message by making it lowercase, stripping whitespace,
        and collapsing multiple spaces into a single space.
        """
        if not message:
            return ""
        # Convert message to string, lowercase it, strip ends, and replace multiple spaces with one
        cleaned = str(message).lower().strip()
        cleaned = re.sub(r"\s+", " ", cleaned)
        return cleaned

    def process_dynamic_responses(self, response):
        """
        Looks for dynamic tags in the selected response and replaces them with
        real-time system data (like system date and time).
        """
        # Inject dynamic date
        if "{dynamic_date}" in response:
            now = datetime.now()
            # Professional full date format: Monday, July 06, 2026
            formatted_date = now.strftime("%A, %B %d, %Y")
            response = response.replace("{dynamic_date}", formatted_date)

        # Inject dynamic time
        if "{dynamic_time}" in response:
            now = datetime.now()
            # Human readable time format: 08:30 AM
            formatted_time = now.strftime("%I:%M %p")
            response = response.replace("{dynamic_time}", formatted_time)

        return response

    def get_response(self, user_message):
        """
        Finds the matching rule based on regex pattern matching and returns the response.
        If no rules match, a default fallback message is returned.
        """
        # 1. Preprocess and clean the user's message
        cleaned = self.clean_message(user_message)

        if not cleaned:
            return "Please type something so I can help you!"

        # 2. Iterate through loaded rules
        for rule in self.rules:
            patterns = rule.get("patterns", [])
            for pattern in patterns:
                try:
                    # Perform regex search (case-insensitive check is redundant but safe since cleaned is lowercase)
                    if re.search(pattern, cleaned, re.IGNORECASE):
                        responses = rule.get("responses", [])
                        if responses:
                            # Select a random response (bonus feature support)
                            selected_response = random.choice(responses)
                            # Render dynamic fields like date/time
                            return self.process_dynamic_responses(selected_response)
                except re.error as re_err:
                    # Gracefully log regular expression compilation errors if they occur
                    print(f"Invalid regex pattern '{pattern}' in intent '{rule.get('intent')}': {re_err}")
                    continue

        # 3. Fallback response for unmatched input queries
        return "Sorry, I didn't understand your question. Please try asking something else."

# Self-testing block
if __name__ == "__main__":
    bot = RuleBasedChatbot()
    print("Testing Greetings:")
    print("User: 'Hello bot!' -> Response:", bot.get_response("Hello bot!"))
    print("\nTesting Time/Date:")
    print("User: 'what is the current date?' -> Response:", bot.get_response("what is the current date?"))
    print("User: 'what time is it?' -> Response:", bot.get_response("what time is it?"))
    print("\nTesting Unknown query:")
    print("User: 'random gibberish string' -> Response:", bot.get_response("random gibberish string"))
