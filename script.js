let currentChat = "";
let currentChatId = "";
function getTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}
const chatKey = (id) => `chat_${id}`;
const unreadKey = (id) => `unread_${id}`;
const lastKey = (id) => `last_${id}`;
function openChat(el) {
  currentChat = el.dataset.chat;
  currentChatId = el.querySelector(".unread").id.replace("unread-", "");

  setUnread(currentChatId, 0);
  updateUnreadUI(currentChatId);

  document.getElementById("chatListScreen").style.display = "none";
  document.getElementById("chatScreen").style.display = "flex";
  document.getElementById("chatName").innerText = currentChat;

  loadMessages();
}
function goBack() {
  document.getElementById("chatScreen").style.display = "none";
  document.getElementById("chatListScreen").style.display = "block";
}
function loadMessages() {
  const box = document.getElementById("messages");
  box.innerHTML = "";

  const data = JSON.parse(localStorage.getItem(chatKey(currentChatId))) || [];

  data.forEach((m) => {
    const div = document.createElement("div");
    div.className = `msg ${m.sent ? "sent" : "received"}`;
    div.innerHTML = `
      ${m.text}
      <div class="msg-info">
        ${m.time} ${m.sent ? '<span class="ticks blue">✔✔</span>' : ""}
      </div>
    `;
    box.appendChild(div);
  });

  box.scrollTop = box.scrollHeight;
}
function saveMessage(msg) {
  const data = JSON.parse(localStorage.getItem(chatKey(currentChatId))) || [];
  data.push(msg);
  localStorage.setItem(chatKey(currentChatId), JSON.stringify(data));
}
function sendMessage() {
  const input = document.getElementById("msgInput");
  if (!input.value.trim()) return;

  const msg = { text: input.value, time: getTime(), sent: true };

  saveMessage(msg);
  saveLastMessage(currentChatId, msg.text, msg.time);
  loadMessages();
  loadLastMessage(currentChatId);

  input.value = "";
}
function receiveMessage(chatId, chatName, text) {
  const msg = {
    text: text,
    time: getTime(),
    sent: false,
  };

  const data = JSON.parse(localStorage.getItem(chatKey(chatId))) || [];
  data.push(msg);
  localStorage.setItem(chatKey(chatId), JSON.stringify(data));

  saveLastMessage(chatId, text, msg.time);
  loadLastMessage(chatId);

  if (currentChatId !== chatId) {
    const count = getUnread(chatId) + 1;
    setUnread(chatId, count);
    updateUnreadUI(chatId);
  } else {
    loadMessages();
  }
}
function setUnread(id, v) {
  localStorage.setItem(unreadKey(id), v);
}

function getUnread(id) {
  return parseInt(localStorage.getItem(unreadKey(id))) || 0;
}

function updateUnreadUI(id) {
  const el = document.getElementById(`unread-${id}`);
  const count = getUnread(id);
  if (el) {
    el.innerText = count;
    el.style.display = count > 0 ? "inline-block" : "none";
  }
}

function saveLastMessage(id, text, time) {
  localStorage.setItem(lastKey(id), JSON.stringify({ text, time }));
}
function loadLastMessage(id) {
  const data = JSON.parse(localStorage.getItem(lastKey(id)));
  if (!data) return;

  document.getElementById(`preview-${id}`).innerText = data.text;
  document.getElementById(`time-${id}`).innerText = data.time;
}
window.onload = () => {
  ["chat1", "chat2"].forEach((id) => {
    updateUnreadUI(id);
    loadLastMessage(id);
  });
};
