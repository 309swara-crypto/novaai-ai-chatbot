const API_BASE_URL = window.location.port === "5500" ? "http://localhost:5000/api" : "/api";
const form = document.getElementById("chatForm");
const input = document.getElementById("userInput");
const messages = document.getElementById("messages");
const micBtn = document.getElementById("micBtn");
const photoBtn = document.getElementById("photoBtn");
const photoInput = document.getElementById("photoInput");
let history = [];
let selectedImage = null;

function addMessage(text, type) {
  const div = document.createElement("div");
  div.className = "msg " + type;
  div.textContent = text;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
  return div;
}

function speak(text) {
  const clean = text.replace(/\*\*/g, "");
  const utter = new SpeechSynthesisUtterance(clean);
  utter.lang = "hi-IN";
  speechSynthesis.speak(utter);
}

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SpeechRecognition && micBtn) {
  const recog = new SpeechRecognition();
  recog.lang = "hi-IN";
  micBtn.addEventListener("click", () => { micBtn.textContent = "🎙️"; recog.start(); });
  recog.onresult = (e) => { input.value = e.results[0][0].transcript; micBtn.textContent = "🎤"; form.requestSubmit(); };
  recog.onend = () => { micBtn.textContent = "🎤"; };
} else if (micBtn) { micBtn.style.display = "none"; }

if (photoBtn && photoInput) {
  photoBtn.addEventListener("click", () => photoInput.click());
  photoInput.addEventListener("change", () => {
    const file = photoInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      selectedImage = { mime: file.type, data: reader.result.split(",")[1] };
      input.placeholder = "Photo ready hai, sawal likho ya Send dabao";
      input.focus();
    };
    reader.readAsDataURL(file);
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message && !selectedImage) return;
  addMessage((selectedImage ? "📷 " : "") + (message || "Photo bheji"), "user");
  input.value = "";
  input.placeholder = "Message likho...";
  const typing = addMessage("NovaAI soch raha hai...", "bot");
  try {
    const res = await fetch(API_BASE_URL + "/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, image: selectedImage }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error");
    typing.textContent = data.reply;
    speak(data.reply);
    history.push({ role: "user", parts: [{ text: message || "Photo bheji" }] });
    history.push({ role: "model", parts: [{ text: data.reply }] });
  } catch (err) {
    typing.textContent = "Sorry, kuch gadbad ho gayi. Server chal raha hai kya, check karo.";
  }
  selectedImage = null;
  photoInput.value = "";
  messages.scrollTop = messages.scrollHeight;
});

document.getElementById("newChatBtn").addEventListener("click", () => {
  history = [];
  messages.innerHTML = '<div class="msg bot">Hi! Main NovaAI hu, me apki help karunga 😊</div>';
});
