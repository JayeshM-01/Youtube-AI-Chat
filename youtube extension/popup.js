const BACKEND_URL = "http://localhost:8000";

const loadBtn = document.getElementById("loadBtn");
const askBtn = document.getElementById("askBtn");
const questionInput = document.getElementById("question");
const chat = document.getElementById("chat");
const status = document.getElementById("status");

let videoLoaded = false;

function addMessage(text, type) {
  const div = document.createElement("div");
  div.className = `message ${type}`;
  div.textContent = text;
  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

// 🔹 Load / ingest video
loadBtn.onclick = async () => {
  status.textContent = "";
  chat.innerHTML = "";

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });

  if (!tab.url || !tab.url.includes("youtube.com/watch")) {
    status.textContent = "Open a YouTube video first.";
    return;
  }

  status.textContent = "Indexing video…";

  try {
    const res = await fetch(`${BACKEND_URL}/ingest-youtube`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ video_url: tab.url }),
    });

    if (!res.ok) throw new Error();

    videoLoaded = true;
    questionInput.disabled = false;
    askBtn.disabled = false;
    status.textContent = "Video indexed. Ask away 👇";

  } catch {
    status.textContent = "Error indexing video.";
  }
};

// 🔹 Ask question
askBtn.onclick = async () => {
  const question = questionInput.value.trim();
  if (!question || !videoLoaded) return;

  questionInput.value = "";
  addMessage(question, "user");
  status.textContent = "Thinking…";

  try {
    const res = await fetch(`${BACKEND_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: question }),
    });

    if (!res.ok) throw new Error();

    const data = await res.json();
    addMessage(data.response, "bot");
    status.textContent = "";

  } catch {
    status.textContent = "Error getting answer.";
  }
};
