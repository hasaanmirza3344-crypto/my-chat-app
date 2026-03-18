const ably = new Ably.Realtime('8O7-Xg.mZ9_9A:pYv6E7x7fE5u9K9u'); 
const channel = ably.channels.get('secure-chat-v3');
let myName = "";
let currentChatPartner = "";

function startApp() {
    const input = document.getElementById('username-input');
    if (input.value.trim() !== "") {
        myName = input.value.trim();
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('dashboard-screen').style.display = 'flex';
        document.getElementById('my-name-tag').textContent = myName;
    }
}

// 1. CHAT REQUEST BHEJNA
function sendChatRequest() {
    const target = document.getElementById('target-user-input').value.trim();
    if (target !== "" && target !== myName) {
        channel.publish('request', { from: myName, to: target, type: 'chat-req' });
        document.getElementById('request-status').textContent = "Request sent to " + target + "...";
    }
}

// 2. MESSAGES & REQUESTS KO SUNNA
channel.subscribe((msg) => {
    const data = msg.data;

    // Chat Request Receive Hona
    if (msg.name === 'request' && data.to === myName && data.type === 'chat-req') {
        showRequestOverlay(data.from);
    }
    
    // Request ka Answer (Accept/Reject)
    if (msg.name === 'response' && data.to === myName) {
        if (data.status === 'accepted') {
            openChat(data.from);
        } else {
            alert(data.from + " rejected your request.");
            document.getElementById('request-status').textContent = "";
        }
    }

    // Sirf us bande ke messages dikhana jiske sath chat open hai
    if (msg.name === 'chat-msg') {
        if ((data.sender === currentChatPartner && data.receiver === myName) || 
            (data.sender === myName && data.receiver === currentChatPartner)) {
            displayMessage(data, data.sender === myName ? 'sent' : 'received');
        }
    }
});

function showRequestOverlay(fromName) {
    document.getElementById('request-overlay').style.display = 'flex';
    document.getElementById('requesting-user-name').textContent = fromName + " wants to chat.";
    
    document.getElementById('accept-req').onclick = () => {
        channel.publish('response', { from: myName, to: fromName, status: 'accepted' });
        document.getElementById('request-overlay').style.display = 'none';
        openChat(fromName);
    };
    
    document.getElementById('reject-req').onclick = () => {
        channel.publish('response', { from: myName, to: fromName, status: 'rejected' });
        document.getElementById('request-overlay').style.display = 'none';
    };
}

function openChat(partner) {
    currentChatPartner = partner;
    document.getElementById('dashboard-screen').style.display = 'none';
    document.getElementById('chat-screen').style.display = 'flex';
    document.getElementById('chat-with-name').textContent = partner;
    document.getElementById('chat-box').innerHTML = ""; // Clear old chat UI
}

function sendMessage() {
    const input = document.getElementById('user-input');
    if (input.value.trim() !== "") {
        channel.publish('chat-msg', { 
            text: input.value, 
            sender: myName, 
            receiver: currentChatPartner,
            type: 'text' 
        });
        input.value = "";
    }
}

function displayMessage(data, type) {
    const chatBox = document.getElementById('chat-box');
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', type);
    msgDiv.textContent = data.text;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function goBack() {
    document.getElementById('chat-screen').style.display = 'none';
    document.getElementById('dashboard-screen').style.display = 'flex';
    currentChatPartner = "";
}