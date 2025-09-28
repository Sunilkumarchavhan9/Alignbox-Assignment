let socket;
let currentUser = null;
let currentGroupId = 1;
let isTyping = false;
let typingTimer;

function initializeIcons() {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

document.addEventListener('DOMContentLoaded', function() {
    showUserModal();
    initializeEventListeners();
    initializeIcons();
});

function showUserModal() {
    const modal = document.getElementById('userModal');
    modal.style.display = 'block';
}

function hideUserModal() {
    const modal = document.getElementById('userModal');
    modal.style.display = 'none';
}

function initializeEventListeners() {
    const messageInput = document.getElementById('messageInput');
    const usernameInput = document.getElementById('username');
    const displayNameInput = document.getElementById('displayName');
    
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    usernameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            joinChat();
        }
    });
    
    displayNameInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            joinChat();
        }
    });
    
    messageInput.addEventListener('input', function() {
        handleTyping();
    });
}

async function joinChat() {
    const username = document.getElementById('username').value.trim();
    const displayName = document.getElementById('displayName').value.trim();
    const isAnonymous = document.getElementById('isAnonymous').checked;
    
    if (!username || !displayName) {
        alert('Please fill in all fields');
        return;
    }
    
    try {
        const response = await fetch('/api/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                display_name: displayName,
                is_anonymous: isAnonymous
            })
        });
        
        if (response.ok) {
            currentUser = await response.json();
            hideUserModal();
            initializeSocket();
            loadMessages();
            
            if (isAnonymous) {
                showAnonymousBanner();
            }
        } else {
            alert('Failed to create user. Please try again.');
        }
    } catch (error) {
        console.error('Error joining chat:', error);
        alert('Failed to join chat. Please try again.');
    }
}

function initializeSocket() {
    socket = io();
    
    socket.on('connect', function() {
        console.log('Connected to server');
        socket.emit('join-group', {
            groupId: currentGroupId,
            userId: currentUser.id
        });
    });
    
    socket.on('new-message', function(message) {
        addMessageToChat(message);
    });
    
    socket.on('user-typing', function(data) {
        showTypingIndicator(data.isTyping);
    });
    
    socket.on('user-joined', function(data) {
        console.log('User joined:', data);
    });
    
    socket.on('user-left', function(data) {
        console.log('User left:', data);
    });
    
    socket.on('error', function(error) {
        console.error('Socket error:', error);
        alert('Connection error: ' + error.message);
    });
}

async function loadMessages() {
    try {
        const response = await fetch(`/api/groups/${currentGroupId}/messages`);
        const messages = await response.json();
        
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = `
            <div class="date-separator">
                <span>8/20/2020</span>
            </div>
        `;
        
        messages.forEach(message => {
            addMessageToChat(message);
        });
        
        scrollToBottom();
    } catch (error) {
        console.error('Error loading messages:', error);
    }
}

function addMessageToChat(message) {
    const chatMessages = document.getElementById('chatMessages');
    const messageElement = createMessageElement(message);
    chatMessages.appendChild(messageElement);
    initializeIcons();
    scrollToBottom();
}

function createMessageElement(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.user_id === currentUser.id ? 'sent' : 'received'}`;
    
    const isOwnMessage = message.user_id === currentUser.id;
    const displayName = message.is_anonymous ? 'Anonymous' : message.display_name;
    const messageTime = formatTime(message.created_at);
    
    if (isOwnMessage) {
        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-bubble">${escapeHtml(message.content)}</div>
                <div class="message-time">
                    ${messageTime}
                    <span class="message-status">✓✓</span>
                </div>
            </div>
        `;
    } else {
        const avatarUrl = message.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&size=40&background=random&color=fff&bold=true`;
        messageDiv.innerHTML = `
            <img src="${avatarUrl}" alt="${displayName}" class="message-avatar" onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&size=40&background=6366f1&color=fff&bold=true'">
            <div class="message-content">
                <div class="message-sender">${escapeHtml(displayName)}</div>
                <div class="message-bubble">${escapeHtml(message.content)}</div>
                <div class="message-time">${messageTime}</div>
            </div>
        `;
    }
    
    return messageDiv;
}

function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const content = messageInput.value.trim();
    
    if (!content || !socket) return;
    
    socket.emit('send-message', {
        groupId: currentGroupId,
        userId: currentUser.id,
        content: content
    });
    
    messageInput.value = '';
    stopTyping();
}

function handleTyping() {
    if (!isTyping) {
        isTyping = true;
        socket.emit('typing', {
            groupId: currentGroupId,
            userId: currentUser.id,
            isTyping: true
        });
    }
    
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => {
        stopTyping();
    }, 1000);
}

function stopTyping() {
    if (isTyping) {
        isTyping = false;
        socket.emit('typing', {
            groupId: currentGroupId,
            userId: currentUser.id,
            isTyping: false
        });
    }
}

function showTypingIndicator(show) {
    const typingIndicator = document.getElementById('typingIndicator');
    typingIndicator.style.display = show ? 'block' : 'none';
}

function scrollToBottom() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function toggleAnonymous() {
    const banner = document.getElementById('anonymousBanner');
    const isVisible = banner.style.display !== 'none';
    banner.style.display = isVisible ? 'none' : 'block';
}

function showAnonymousBanner() {
    const banner = document.getElementById('anonymousBanner');
    banner.style.display = 'block';
}

function goBack() {
    if (confirm('Are you sure you want to leave the chat?')) {
        window.location.href = '/';
    }
}

function openCamera() {
    alert('Camera functionality not implemented yet');
}

function attachFile() {
    alert('File attachment functionality not implemented yet');
}

window.addEventListener('beforeunload', function() {
    if (socket) {
        socket.disconnect();
    }
});
