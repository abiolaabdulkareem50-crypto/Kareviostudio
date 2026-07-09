/**
 * ==========================================
 * KAREVIO AI - STREAMING FRONTEND ENGINE
 * ==========================================
 */

document.addEventListener('DOMContentLoaded', () => {
    initKarevioAIAssistant();
});

function initKarevioAIAssistant() {
    // 1. Inject UI Elements Directly Into DOM
    const botContainer = document.createElement('div');
    botContainer.id = 'karevio-ai-root';
    botContainer.innerHTML = `
        <!-- Floating Trigger Button -->
        <button class="karevio-ai-trigger" id="aiTrigger" aria-label="Open Karevio AI Assistant">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <span class="pulse-ring"></span>
        </button>

        <!-- Glassmorphic Chat Window -->
        <div class="karevio-ai-window" id="aiWindow">
            <!-- Header Section -->
            <div class="ai-header">
                <div class="ai-profile">
                    <div class="ai-avatar-wrapper">
                        <img class="ai-avatar" src="https://i.postimg.cc/B6w8Hj7g/Whats-App-Image-2026-07-07-at-11-49-08-AM.jpg" alt="Karevio AI Avatar">
                        <span class="active-dot"></span>
                    </div>
                    <div class="ai-identity">
                        <span class="ai-name">Karevio AI</span>
                        <span class="ai-status">Online • Assistant</span>
                    </div>
                </div>
                <div class="ai-controls">
                    <button class="ai-control-btn" id="aiClear" title="Clear Chat history">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                    <button class="ai-control-btn" id="aiMaximize" title="Toggle Expanded Mode">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
                    </button>
                    <button class="ai-control-btn" id="aiMinimize" title="Minimize Chat Window">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    </button>
                </div>
            </div>

            <!-- Body Area containing Chat -->
            <div class="ai-body" id="aiBody"></div>

            <!-- Horizontal quick queries wrapper -->
            <div class="ai-pills-row" id="aiPillsRow">
                <button class="ai-pill" data-prompt="I would like a custom quote for a project.">Get Quote 📋</button>
                <button class="ai-pill" data-prompt="Tell me about Book Trailer Videos">Book Trailers 🎥</button>
                <button class="ai-pill" data-prompt="What is your pricing?">Pricing 💸</button>
                <button class="ai-pill" data-prompt="Can I see samples of your work and portfolio?">Portfolio 📁</button>
                <button class="ai-pill" data-prompt="How can I contact the KarevioStudio team?">Contact 📱</button>
                <button class="ai-pill" data-prompt="Tell me about AI Renovation Videos">AI Renovations 🏠</button>
            </div>

            <!-- Input area containing Form inputs -->
            <div class="ai-footer">
                <form id="aiForm" class="ai-input-form">
                    <textarea class="ai-textarea" id="aiInput" placeholder="Ask anything about KarevioStudio..." rows="1" autocomplete="off" required></textarea>
                    <button class="ai-submit-btn" type="submit" id="aiSubmit" aria-label="Send query">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                    </button>
                </form>
            </div>
        </div>
    `;
    document.body.appendChild(botContainer);

    // 2. Selectors
    const trigger = document.getElementById('aiTrigger');
    const windowEl = document.getElementById('aiWindow');
    const minimize = document.getElementById('aiMinimize');
    const maximize = document.getElementById('aiMaximize');
    const clearHistory = document.getElementById('aiClear');
    const body = document.getElementById('aiBody');
    const form = document.getElementById('aiForm');
    const input = document.getElementById('aiInput');
    const pills = document.querySelectorAll('.ai-pill');

    // API URL - Backend Express Service address
    const API_ENDPOINT = 'https://kareviostudio.onrender.com';

    let historyMemory = [];

    // 3. Setup Events
    trigger.addEventListener('click', () => {
        windowEl.classList.toggle('active');
        if (windowEl.classList.contains('active')) {
            scrollToBottom();
            input.focus();
        }
    });

    minimize.addEventListener('click', () => {
        windowEl.classList.remove('active');
    });

    maximize.addEventListener('click', () => {
        windowEl.classList.toggle('expanded');
    });

    clearHistory.addEventListener('click', () => {
        if (confirm("Would you like to clear the conversation?")) {
            sessionStorage.removeItem('karevio_ai_history');
            historyMemory = [];
            body.innerHTML = '';
            showDefaultWelcome();
        }
    });

    // Enter to Send, Shift+Enter for newline
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            form.requestSubmit();
        }
    });

    // Handle Quick Reply Pill Selections
    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            const promptText = pill.getAttribute('data-prompt');
            sendMessageToServer(promptText);
        });
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        sendMessageToServer(text);
        input.value = '';
    });

    // Auto-expand textarea
    input.addEventListener('input', () => {
        input.style.height = 'auto';
        input.style.height = (input.scrollHeight) + 'px';
    });

    // 4. Initialize Core State
    loadHistoryOrWelcome();

    // Generate accurate timestamps
    function getFormattedTimestamp() {
        const now = new Date();
        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        return `${hours}:${minutes} ${ampm}`;
    }

    // Parse simple Markdown elements inside dynamic stream loops
    function parseMarkdownToHTML(text) {
        let parsed = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/• (.*?)/g, '<li>$1</li>')
            .replace(/\n/g, '<br>');
        return parsed;
    }

    // Display Default Welcome message
    function showDefaultWelcome() {
        const timeStr = getFormattedTimestamp();
        const welcomeText = `Welcome to KarevioStudio 👋\n\nI'm Karevio AI.\n\nI'm here to help you with:\n• Book Trailer Videos\n• Flyer Design\n• Book Cover Design\n• Book Mockups\n• Logo Design\n• AI Time-lapse Videos\n• AI Renovation Videos\n\nAsk me anything!`;
        appendMessage(welcomeText, 'bot', timeStr, false);
    }

    // Load dynamic page memory
    function loadHistoryOrWelcome() {
        const stored = sessionStorage.getItem('karevio_ai_history');
        if (stored) {
            historyMemory = JSON.parse(stored);
            historyMemory.forEach(msg => {
                appendMessage(msg.text, msg.sender, msg.timestamp, false);
            });
        } else {
            showDefaultWelcome();
        }
    }

    // Push state tracking
    function saveMessageToStorage(text, sender, timestamp) {
        historyMemory.push({ text, sender, timestamp });
        sessionStorage.setItem('karevio_ai_history', JSON.stringify(historyMemory));
    }

    // Append complete UI bubbles to layout
    function appendMessage(text, sender, timestamp, saveState = true) {
        const msgWrapper = document.createElement('div');
        msgWrapper.className = `ai-msg-row ${sender}`;

        const isBot = sender === 'bot';
        const avatarSrc = isBot 
            ? 'https://i.postimg.cc/B6w8Hj7g/Whats-App-Image-2026-07-07-at-11-49-08-AM.jpg' 
            : 'https://i.postimg.cc/fTqFTRVW/gradient-circle.png'; // Fallback visual user avatar

        msgWrapper.innerHTML = `
            <img class="ai-bubble-avatar" src="${avatarSrc}" alt="${sender} Avatar">
            <div class="ai-bubble-content">
                <div class="ai-bubble-text">${parseMarkdownToHTML(text)}</div>
                <div class="ai-bubble-meta">
                    <span class="ai-bubble-time">${timestamp}</span>
                    ${isBot ? `<button class="ai-copy-btn" title="Copy Message"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>` : ''}
                </div>
            </div>
        `;

        body.appendChild(msgWrapper);
        scrollToBottom();

        // Bind copy interaction
        if (isBot) {
            const copyBtn = msgWrapper.querySelector('.ai-copy-btn');
            copyBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(text);
                copyBtn.innerHTML = `<span style="font-size:10px; color:var(--accent-secondary);">Copied!</span>`;
                setTimeout(() => {
                    copyBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
                }, 1500);
            });
        }

        if (saveState) {
            saveMessageToStorage(text, sender, timestamp);
        }
    }

    // Append temporary message elements to display streaming chunks
    function appendEmptyBotBubble() {
        const msgWrapper = document.createElement('div');
        msgWrapper.className = `ai-msg-row bot streaming`;
        msgWrapper.id = 'activeStreamBubble';
        msgWrapper.innerHTML = `
            <img class="ai-bubble-avatar" src="https://i.postimg.cc/B6w8Hj7g/Whats-App-Image-2026-07-07-at-11-49-08-AM.jpg" alt="Bot Avatar">
            <div class="ai-bubble-content">
                <div class="ai-bubble-text" id="activeStreamText">
                    <div class="loading-ring"><span></span><span></span><span></span></div>
                </div>
                <div class="ai-bubble-meta">
                    <span class="ai-bubble-time">${getFormattedTimestamp()}</span>
                </div>
            </div>
        `;
        body.appendChild(msgWrapper);
        scrollToBottom();
        return msgWrapper;
    }

    // Core Fetch/Stream Logic
    async function sendMessageToServer(userPrompt) {
        appendMessage(userPrompt, 'user', getFormattedTimestamp());
        const streamBubble = appendEmptyBotBubble();
        const streamTarget = document.getElementById('activeStreamText');

        let rawBuffer = '';

        try {
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userPrompt,
                    history: historyMemory
                })
            });

            if (!response.ok) {
                throw new Error("HTTP connection failure connecting to local Express proxy server.");
            }

            // Stream decoder reader
            const reader = response.body.getReader();
            const decoder = new TextDecoder("utf-8");

            // Remove initial animated loader inside stream wrapper
            streamTarget.innerHTML = '';

            let finished = false;

            while (!finished) {
                const { value, done } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const dataStr = line.slice(6).trim();

                        if (dataStr === '[DONE]') {
                            finished = true;
                            break;
                        }

                        try {
                            const parsed = JSON.parse(dataStr);
                            if (parsed.text) {
                                rawBuffer += parsed.text;
                                streamTarget.innerHTML = parseMarkdownToHTML(rawBuffer);
                                scrollToBottom();
                            }
                        } catch (e) {
                            // Suppress chunk alignment errors during split lines
                        }
                    }
                }
            }

            // Finalize active stream states, lock down history
            streamBubble.id = '';
            streamBubble.classList.remove('streaming');
            saveMessageToStorage(rawBuffer, 'bot', getFormattedTimestamp());

            // Add final copy action inside compiled stream
            const metaContainer = streamBubble.querySelector('.ai-bubble-meta');
            const copyBtn = document.createElement('button');
            copyBtn.className = 'ai-copy-btn';
            copyBtn.title = "Copy Message";
            copyBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
            copyBtn.addEventListener('click', () => {
                navigator.clipboard.writeText(rawBuffer);
                copyBtn.innerHTML = `<span style="font-size:10px; color:var(--accent-secondary);">Copied!</span>`;
                setTimeout(() => {
                    copyBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
                }, 1500);
            });
            metaContainer.appendChild(copyBtn);

        } catch (error) {
            console.error(error);
            if (streamTarget) {
                streamTarget.innerHTML = `<span style="color:#FF4A4A;">Error connecting to Karevio AI backend. Please verify server is online and try again.</span>`;
            }
        }
    }

    function scrollToBottom() {
        body.scrollTop = body.scrollHeight;
    }
}