/**
 * RuleBot Javascript Controller
 * Handles Fetch API requests, LocalStorage storage, Speech Recognition, 
 * Voice Synthesis, statistics updates, and PDF exporting.
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- DOM Element Selectors ---
  const chatForm = document.getElementById("chat-form");
  const chatInput = document.getElementById("chat-input");
  const messageList = document.getElementById("message-list");
  const welcomeCard = document.getElementById("welcome-card");
  
  // Theme & Navigation Elements
  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const themeIconDark = themeToggleBtn.querySelector(".theme-icon-dark");
  const themeIconLight = themeToggleBtn.querySelector(".theme-icon-light");
  const toggleSidebarBtn = document.getElementById("toggle-sidebar-btn");
  const closeSidebarBtn = document.getElementById("close-sidebar-btn");
  const sidebar = document.getElementById("sidebar");
  
  // Controls & Action Elements
  const clearChatBtn = document.getElementById("clear-chat-sidebar-btn");
  const downloadPdfBtn = document.getElementById("download-pdf-btn");
  const voiceInputBtn = document.getElementById("voice-input-btn");
  const voiceMicIcon = document.getElementById("voice-mic-icon");
  const emojiPickerBtn = document.getElementById("emoji-picker-btn");
  const emojiPickerDropdown = document.getElementById("emoji-picker-dropdown");
  
  // Preferences & Stats Elements
  const toggleAutoTts = document.getElementById("toggle-auto-tts");
  const voiceSelect = document.getElementById("voice-select");
  const statTotalMsg = document.getElementById("stat-total-messages");
  const statUserMsg = document.getElementById("stat-user-messages");
  const statBotMsg = document.getElementById("stat-bot-messages");
  const statSessionTime = document.getElementById("stat-session-time");

  // --- State Variables ---
  let messages = [];
  let userMessageCount = 0;
  let botMessageCount = 0;
  let currentTheme = "dark";
  let autoTtsEnabled = true;
  let sessionStartTime = Date.now();
  let speechVoices = [];
  let recognition = null;
  let isListening = false;

  // --- Constants ---
  const LOCAL_STORAGE_HISTORY_KEY = "rulebot_chat_history";
  const LOCAL_STORAGE_THEME_KEY = "rulebot_theme";
  const LOCAL_STORAGE_PREF_KEY = "rulebot_auto_tts";

  // ==========================================================================
  // Core Initialization Routines
  // ==========================================================================

  function initialize() {
    // 1. Load Theme Settings
    loadThemeSettings();
    
    // 2. Load TTS Settings
    loadTtsSettings();

    // 3. Restore Chat History
    restoreChatHistory();

    // 4. Initialize Web Speech Engines
    initSpeechRecognition();
    initSpeechSynthesis();

    // 5. Start Session Stats Timer
    startSessionTimer();

    // 6. Hook Global Event Listeners
    setupEventHandlers();
  }

  // ==========================================================================
  // Theme Management
  // ==========================================================================

  function loadThemeSettings() {
    const savedTheme = localStorage.getItem(LOCAL_STORAGE_THEME_KEY);
    if (savedTheme === "light") {
      setTheme("light");
    } else {
      setTheme("dark");
    }
  }

  function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(LOCAL_STORAGE_THEME_KEY, theme);

    if (theme === "light") {
      themeIconDark.classList.add("d-none");
      themeIconLight.classList.remove("d-none");
    } else {
      themeIconDark.classList.remove("d-none");
      themeIconLight.classList.add("d-none");
    }
  }

  function toggleTheme() {
    if (currentTheme === "dark") {
      setTheme("light");
    } else {
      setTheme("dark");
    }
  }

  // ==========================================================================
  // Preferences & LocalStorage History
  // ==========================================================================

  function loadTtsSettings() {
    const savedAutoTts = localStorage.getItem(LOCAL_STORAGE_PREF_KEY);
    if (savedAutoTts !== null) {
      autoTtsEnabled = savedAutoTts === "true";
      toggleAutoTts.checked = autoTtsEnabled;
    }
  }

  function restoreChatHistory() {
    const historyJSON = localStorage.getItem(LOCAL_STORAGE_HISTORY_KEY);
    if (historyJSON) {
      try {
        messages = JSON.parse(historyJSON);
        if (messages.length > 0) {
          // Hide landing guide if messages exist
          if (welcomeCard) welcomeCard.classList.add("d-none");
          
          // Populate UI
          messages.forEach(msg => {
            renderMessageToDOM(msg.sender, msg.text, msg.timestamp, false);
            if (msg.sender === "user") userMessageCount++;
            else botMessageCount++;
          });
          updateStatsUI();
        }
      } catch (err) {
        console.error("Error restoring chat history, clearing cache:", err);
        localStorage.removeItem(LOCAL_STORAGE_HISTORY_KEY);
      }
    }
  }

  function saveChatToHistory(sender, text, timestamp) {
    messages.push({ sender, text, timestamp });
    localStorage.setItem(LOCAL_STORAGE_HISTORY_KEY, JSON.stringify(messages));
    
    if (sender === "user") {
      userMessageCount++;
    } else {
      botMessageCount++;
    }
    updateStatsUI();
  }

  function clearHistory() {
    if (confirm("Are you sure you want to clear your chat history? This cannot be undone.")) {
      localStorage.removeItem(LOCAL_STORAGE_HISTORY_KEY);
      messages = [];
      userMessageCount = 0;
      botMessageCount = 0;
      updateStatsUI();
      
      // Clean chat list
      messageList.innerHTML = "";
      // Re-append welcome card
      if (welcomeCard) welcomeCard.classList.remove("d-none");
      messageList.appendChild(welcomeCard);
      
      // Cancel speech synthesis
      window.speechSynthesis.cancel();
    }
  }

  // ==========================================================================
  // UI Statistics & Timer
  // ==========================================================================

  function updateStatsUI() {
    statTotalMsg.textContent = userMessageCount + botMessageCount;
    statUserMsg.textContent = userMessageCount;
    statBotMsg.textContent = botMessageCount;
  }

  function startSessionTimer() {
    setInterval(() => {
      const deltaSec = Math.floor((Date.now() - sessionStartTime) / 1000);
      const minutes = Math.floor(deltaSec / 60);
      const seconds = deltaSec % 60;
      statSessionTime.textContent = `${minutes}m ${seconds}s`;
    }, 1000);
  }

  // ==========================================================================
  // Layout Controls (Sidebar Toggle)
  // ==========================================================================

  function toggleSidebar() {
    sidebar.classList.toggle("collapsed");
    sidebar.classList.toggle("collapsed-mobile");
  }

  function closeSidebarMobile() {
    sidebar.classList.add("collapsed-mobile");
  }

  // ==========================================================================
  // Message Rendering & Auto-Scroll
  // ==========================================================================

  function getFormattedTime() {
    const date = new Date();
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12; // conversion of '0' to '12'
    const minutesFormatted = minutes < 10 ? "0" + minutes : minutes;
    return `${hours}:${minutesFormatted} ${ampm}`;
  }

  function renderMessageToDOM(sender, text, timestamp, speakOnRender = false) {
    // Hide welcome card if present
    if (welcomeCard && !welcomeCard.classList.contains("d-none")) {
      welcomeCard.classList.add("d-none");
    }

    // Create wrapper node
    const wrapper = document.createElement("div");
    wrapper.classList.add("message-bubble-wrapper", sender);

    // If bot, add avatar to the left
    if (sender === "bot") {
      const avatarDiv = document.createElement("div");
      avatarDiv.classList.add("chat-avatar-wrapper");
      avatarDiv.innerHTML = `<img src="/static/images/chatbot.png" alt="Bot">`;
      wrapper.appendChild(avatarDiv);
    }

    // Create main content message container
    const messageCard = document.createElement("div");
    messageCard.classList.add("message-card");

    // Message body text
    const textNode = document.createElement("div");
    textNode.classList.add("message-text");
    textNode.textContent = text;
    messageCard.appendChild(textNode);

    // Meta elements (timestamp + utilities)
    const metaNode = document.createElement("div");
    metaNode.classList.add("message-meta");
    
    // Add dynamic speak trigger if it's a bot message
    let speakButtonHTML = "";
    if (sender === "bot") {
      speakButtonHTML = `<button class="btn-speech ms-2" title="Listen response"><i class="fa-solid fa-volume-high"></i></button>`;
    }
    
    metaNode.innerHTML = `<span>${timestamp}</span>${speakButtonHTML}`;
    messageCard.appendChild(metaNode);
    wrapper.appendChild(messageCard);

    // Bind speak event to the speaker button inside bubble
    if (sender === "bot") {
      const speakBtn = metaNode.querySelector(".btn-speech");
      if (speakBtn) {
        speakBtn.addEventListener("click", () => speakBotMessage(text));
      }
    }

    // Append to list & Scroll to Bottom
    messageList.appendChild(wrapper);
    scrollToBottom();

    // Trigger TTS if parameter requests it (auto-play)
    if (sender === "bot" && speakOnRender && autoTtsEnabled) {
      speakBotMessage(text);
    }
  }

  function renderTypingIndicator() {
    const typingWrapper = document.createElement("div");
    typingWrapper.setAttribute("id", "typing-indicator");
    typingWrapper.classList.add("message-bubble-wrapper", "bot");

    const avatarDiv = document.createElement("div");
    avatarDiv.classList.add("chat-avatar-wrapper");
    avatarDiv.innerHTML = `<img src="/static/images/chatbot.png" alt="Bot">`;
    typingWrapper.appendChild(avatarDiv);

    const bubbleNode = document.createElement("div");
    bubbleNode.classList.add("typing-bubble");
    bubbleNode.innerHTML = `
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    `;

    typingWrapper.appendChild(bubbleNode);
    messageList.appendChild(typingWrapper);
    scrollToBottom();
  }

  function removeTypingIndicator() {
    const indicator = document.getElementById("typing-indicator");
    if (indicator) {
      indicator.remove();
    }
  }

  function scrollToBottom() {
    const chatArea = document.getElementById("chat-area");
    chatArea.scrollTop = chatArea.scrollHeight;
  }

  // ==========================================================================
  // Communication (Fetch Backend API)
  // ==========================================================================

  async function handleSendMessage(userMessage) {
    if (!userMessage.trim()) return;

    // Render User message instantly
    const timestamp = getFormattedTime();
    renderMessageToDOM("user", userMessage, timestamp);
    saveChatToHistory("user", userMessage, timestamp);

    // Show Loader
    renderTypingIndicator();

    try {
      // API call using Fetch
      const response = await fetch("/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: userMessage })
      });

      // Remove typing indicators
      removeTypingIndicator();

      if (!response.ok) {
        throw new Error(`API Error: Received status code ${response.status}`);
      }

      const data = await response.json();
      const botResponse = data.response || "Sorry, I received an empty response.";

      // Simulate a small natural typing latency before rendering
      setTimeout(() => {
        const botTimestamp = getFormattedTime();
        renderMessageToDOM("bot", botResponse, botTimestamp, true);
        saveChatToHistory("bot", botResponse, botTimestamp);
      }, 500);

    } catch (error) {
      removeTypingIndicator();
      console.error("Networking Failure: ", error);
      const botTimestamp = getFormattedTime();
      const errorMsg = "System Error: Unable to reach RuleBot backend. Please ensure the Python server is running.";
      renderMessageToDOM("bot", errorMsg, botTimestamp, false);
      saveChatToHistory("bot", errorMsg, botTimestamp);
    }
  }

  // ==========================================================================
  // Speech Recognition (Dictation - Web Speech API)
  // ==========================================================================

  function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      voiceInputBtn.setAttribute("disabled", "true");
      voiceInputBtn.setAttribute("title", "Voice Input (Unsupported in this Browser)");
      console.warn("Speech recognition not supported in this browser environment.");
      return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    // Handling events
    recognition.onstart = () => {
      isListening = true;
      voiceMicIcon.className = "fa-solid fa-microphone-lines";
      voiceInputBtn.classList.add("mic-active");
      chatInput.placeholder = "Listening dictation...";
    };

    recognition.onresult = (event) => {
      const resultTranscript = event.results[0][0].transcript;
      chatInput.value = resultTranscript;
    };

    recognition.onerror = (event) => {
      console.error("Speech Recognition Error: ", event.error);
      stopListening();
    };

    recognition.onend = () => {
      stopListening();
    };
  }

  function toggleSpeechListening() {
    if (!recognition) return;
    
    if (isListening) {
      recognition.stop();
    } else {
      chatInput.value = "";
      recognition.start();
    }
  }

  function stopListening() {
    isListening = false;
    voiceMicIcon.className = "fa-solid fa-microphone";
    voiceInputBtn.classList.remove("mic-active");
    chatInput.placeholder = "Ask RuleBot something...";
  }

  // ==========================================================================
  // Text-To-Speech Synthesis (Web Speech API)
  // ==========================================================================

  function initSpeechSynthesis() {
    if (!window.speechSynthesis) {
      console.warn("Text-to-Speech synthesis is not supported in this browser.");
      return;
    }

    // Populate voice selections dynamically
    const populateVoiceList = () => {
      speechVoices = window.speechSynthesis.getVoices();
      voiceSelect.innerHTML = "";
      
      speechVoices.forEach((voice, index) => {
        // Look for English accents by default
        if (voice.lang.includes("en")) {
          const option = document.createElement("option");
          option.textContent = `${voice.name} (${voice.lang})`;
          option.value = index;
          if (voice.default) option.selected = true;
          voiceSelect.appendChild(option);
        }
      });
      
      // Fallback: If no English voices found, load all
      if (voiceSelect.options.length === 0) {
        speechVoices.forEach((voice, index) => {
          const option = document.createElement("option");
          option.textContent = `${voice.name} (${voice.lang})`;
          option.value = index;
          voiceSelect.appendChild(option);
        });
      }
    };

    populateVoiceList();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = populateVoiceList;
    }
  }

  function speakBotMessage(text) {
    if (!window.speechSynthesis) return;

    // Terminate existing playbacks
    window.speechSynthesis.cancel();

    // Clean text from Markdown bullets for better auditory experience
    const speakingText = text.replace(/•/g, "").replace(/\n/g, ". ");

    const utterance = new SpeechSynthesisUtterance(speakingText);
    
    // Choose active accent option
    if (voiceSelect.value !== "") {
      const selectedIndex = parseInt(voiceSelect.value);
      if (speechVoices[selectedIndex]) {
        utterance.voice = speechVoices[selectedIndex];
      }
    }
    
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }

  // ==========================================================================
  // Emoji Picker Logic
  // ==========================================================================

  function toggleEmojiPicker() {
    emojiPickerDropdown.classList.toggle("d-none");
  }

  function handleEmojiClick(e) {
    if (e.target.classList.contains("emoji-item")) {
      const emoji = e.target.textContent;
      chatInput.value += emoji;
      chatInput.focus();
      emojiPickerDropdown.classList.add("d-none");
    }
  }

  // ==========================================================================
  // exportToPdf (Download logs as PDF via jsPDF)
  // ==========================================================================

  function exportChatHistoryToPdf() {
    if (messages.length === 0) {
      alert("No conversation history available to export.");
      return;
    }

    try {
      const { jsPDF } = window.jspdf;
      // Initialize layout orientation (portrait, units, standard paper size)
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      let cursorY = 20;
      const pageHeight = doc.internal.pageSize.height;
      const pageWidth = doc.internal.pageSize.width;
      const margin = 15;
      const maxTextWidth = pageWidth - (margin * 2);

      // --- PDF Title styling ---
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(79, 70, 229); // Indigo Accent
      doc.text("RuleBot Chat History", margin, cursorY);
      
      cursorY += 8;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139); // Slate Grey
      const dateText = `Export Date: ${new Date().toLocaleString()}`;
      doc.text(dateText, margin, cursorY);

      cursorY += 5;
      doc.setDrawColor(203, 213, 225); // Border Accent
      doc.setLineWidth(0.5);
      doc.line(margin, cursorY, pageWidth - margin, cursorY);
      cursorY += 10;

      // --- Loop messages ---
      messages.forEach(msg => {
        // Calculate dynamic height requirements
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        const nameHeader = msg.sender === "user" ? "USER:" : "BOT:";
        
        doc.setFont("helvetica", "normal");
        const msgText = msg.text;
        // Split text to sizes
        const splitText = doc.splitTextToSize(msgText, maxTextWidth - 10);
        const messageHeight = (splitText.length * 5) + 8;

        // Check page overflow
        if (cursorY + messageHeight > pageHeight - margin) {
          doc.addPage();
          cursorY = 20;
        }

        // Draw background block
        if (msg.sender === "user") {
          doc.setFillColor(241, 245, 249); // slate 100
        } else {
          doc.setFillColor(248, 250, 252); // slate 50
        }
        
        doc.rect(margin, cursorY, maxTextWidth, messageHeight, "F");
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, cursorY, maxTextWidth, messageHeight, "S");

        // Write Sender & Time
        doc.setFont("helvetica", "bold");
        doc.setTextColor(msg.sender === "user" ? 79 : 15, msg.sender === "user" ? 70 : 23, msg.sender === "user" ? 229 : 42);
        doc.text(nameHeader, margin + 4, cursorY + 5);

        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(msg.timestamp, pageWidth - margin - 25, cursorY + 5);

        // Write body content
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42); // slate 900
        doc.text(splitText, margin + 4, cursorY + 11);

        cursorY += messageHeight + 5;
      });

      // Save PDF triggering prompt
      doc.save(`rulebot-chat-history-${Date.now()}.pdf`);

    } catch (pdfErr) {
      console.error("PDF generation failed: ", pdfErr);
      alert("Error occurred while generating PDF file. Please try again.");
    }
  }

  // ==========================================================================
  // Event Bindings
  // ==========================================================================

  function setupEventHandlers() {
    // Send form logic
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const query = chatInput.value.trim();
      if (query) {
        handleSendMessage(query);
        chatInput.value = "";
      }
    });

    // Theme toggler
    themeToggleBtn.addEventListener("click", toggleTheme);

    // Sidebar Toggles
    toggleSidebarBtn.addEventListener("click", toggleSidebar);
    closeSidebarBtn.addEventListener("click", closeSidebarMobile);

    // Sidebar Action handlers
    clearChatBtn.addEventListener("click", clearHistory);
    downloadPdfBtn.addEventListener("click", exportChatHistoryToPdf);

    // Voice Dictation input toggles
    voiceInputBtn.addEventListener("click", toggleSpeechListening);

    // Emoji overlay controls
    emojiPickerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleEmojiPicker();
    });
    emojiPickerDropdown.addEventListener("click", handleEmojiClick);
    
    document.addEventListener("click", (e) => {
      if (!emojiPickerDropdown.classList.contains("d-none") && !emojiPickerBtn.contains(e.target) && !emojiPickerDropdown.contains(e.target)) {
        emojiPickerDropdown.classList.add("d-none");
      }
    });

    // Auto-TTS settings change
    toggleAutoTts.addEventListener("change", (e) => {
      autoTtsEnabled = e.target.checked;
      localStorage.setItem(LOCAL_STORAGE_PREF_KEY, autoTtsEnabled);
      if (!autoTtsEnabled) {
        // Cancel talking instantly
        window.speechSynthesis.cancel();
      }
    });
  }

  // Expose global Quick Query sender so welcome tags can trigger requests
  window.sendQuickQuery = function (queryText) {
    handleSendMessage(queryText);
  };

  // Run the initialization
  initialize();
});
