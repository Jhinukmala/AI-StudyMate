const promptInput = document.getElementById("prompt-input");
const generateBtn = document.getElementById("generate-btn");
const buttonText = document.getElementById("button-text");
const charCount = document.getElementById("char-count");
const responseSection = document.getElementById("response-section");
const loading = document.getElementById("loading");
const answer = document.getElementById("answer");
const errorBox = document.getElementById("error-box");
const copyBtn = document.getElementById("copy-btn");

let currentMode = "chat";

const modeContent = {
  chat: {
    title: 'What are we learning <span>today?</span>',
    subtitle: "Ask a question and let your AI study partner help you understand it.",
    label: "YOUR QUESTION",
    placeholder: "For example: Explain the difference between supervised and unsupervised learning..."
  },
  summarize: {
    title: 'Make your notes <span>easier to revise.</span>',
    subtitle: "Paste your study material and get a clear, concise summary.",
    label: "PASTE YOUR NOTES",
    placeholder: "Paste a paragraph, chapter extract, or your class notes here..."
  },
  quiz: {
    title: 'Ready to test your <span>knowledge?</span>',
    subtitle: "Enter a topic or notes and generate a quick practice quiz.",
    label: "TOPIC OR STUDY MATERIAL",
    placeholder: "For example: Operating System — process, threads, and scheduling..."
  },
  explain: {
    title: 'Let’s break it <span>down.</span>',
    subtitle: "Choose a difficult topic and get a beginner-friendly explanation.",
    label: "TOPIC TO EXPLAIN",
    placeholder: "For example: Explain backpropagation in neural networks..."
  }
};

function setMode(mode) {
  currentMode = mode;
  const content = modeContent[mode];
  document.getElementById("page-title").innerHTML = content.title;
  document.getElementById("page-subtitle").textContent = content.subtitle;
  document.getElementById("input-label").textContent = content.label;
  promptInput.placeholder = content.placeholder;

  document.querySelectorAll("[data-mode]").forEach(button => {
    button.classList.toggle("active", button.classList.contains("nav-item") && button.dataset.mode === mode);
    button.classList.toggle("selected", button.classList.contains("mode-chip") && button.dataset.mode === mode);
  });
}

document.querySelectorAll("[data-mode]").forEach(button => {
  button.addEventListener("click", () => setMode(button.dataset.mode));
});

promptInput.addEventListener("input", () => {
  charCount.textContent = `${promptInput.value.length} / 5000`;
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    const text = button.textContent;
    if (text.toLowerCase().includes("summarize")) setMode("summarize");
    else if (text.toLowerCase().includes("quiz")) setMode("quiz");
    else setMode("chat");
    promptInput.value = text;
    charCount.textContent = `${text.length} / 5000`;
    promptInput.focus();
  });
});

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
  answer.hidden = true;
  loading.hidden = true;
}

generateBtn.addEventListener("click", async () => {
  const prompt = promptInput.value.trim();

  responseSection.hidden = false;
  errorBox.hidden = true;
  answer.hidden = true;

  if (!prompt) {
    showError("Please type a question or paste your study notes before generating a response.");
    promptInput.focus();
    return;
  }
  if (prompt.length > 5000) {
    showError("Your input is too long. Please keep it under 5,000 characters.");
    return;
  }

  generateBtn.disabled = true;
  buttonText.textContent = "Generating...";
  loading.hidden = false;

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, mode: currentMode })
    });

    const data = await response.json();
    loading.hidden = true;

    if (!response.ok) {
      showError(data.error || "Something went wrong. Please try again.");
      return;
    }
    if (!data.answer || !data.answer.trim()) {
      showError("The AI returned an empty response. Please try again with a clearer prompt.");
      return;
    }

    answer.innerHTML = DOMPurify.sanitize(marked.parse(data.answer));
    answer.hidden = false;
  } catch (error) {
    console.error("StudyMate error:", error);
    showError("Error: " + error.message);
  } finally {
    generateBtn.disabled = false;
    buttonText.textContent = "Generate response";
  }
});

copyBtn.addEventListener("click", async () => {
  if (!answer.textContent) return;
  try {
    await navigator.clipboard.writeText(answer.textContent);
    copyBtn.textContent = "Copied!";
    setTimeout(() => { copyBtn.textContent = "Copy response"; }, 1400);
  } catch {
    copyBtn.textContent = "Copy unavailable";
  }
});
