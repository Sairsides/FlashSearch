// 1. Local ollama path
const LOCAL_OLLAMA_URL = "http://localhost:11434/api/generate";

// Element
const aiSearchInput = document.getElementById("aiSearchInput");
const answerViewport = document.getElementById("answerViewport");
const responseText = document.getElementById("responseText");
const searchPalette = document.getElementById("searchPalette");

// 2. Chat
async function streamAiResponse(userPrompt) {
  answerViewport.classList.remove("hidden");
  responseText.innerHTML = '<span class="loading-pulse">Ollama background engine processing variables...</span>';

  try {
    const response = await fetch(LOCAL_OLLAMA_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
          "model": "llama3.2", //your model
          "prompt": `System Directive: You are a concise, direct utility assistant. Provide straight, informative answers without introductory fluff, filler words, conversational chitchat, or generic safety lectures. Question: ${userPrompt}`,
          "stream": false 
        }) 
    });

    if (!response.ok) {
      throw new Error(`Local daemon loop instance actively refused application request rules.`);
    }

    const data = await response.json();
    const answerText = data.response;

    //Render response
    renderMarkdownContent(answerText);

  } catch (error) {
    console.error("FlashSearch Local Service Engine Fault:", error);
    responseText.innerHTML = `
      <span style="color:#ef4444; font-family:'JetBrains Mono'; display:block; margin-bottom:8px;">System Error: Cannot reach local Ollama daemon loop.</span>
      <span style="color:var(--text-muted); font-size:13px;">Make sure your installer finished or run <code>ollama run llama3.2</code> in your console branch stream!</span>
    `;
  }
}


// 3 
function renderMarkdownContent(text) {
  let formattedText = text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\n/g, "<br>");

  const codeBlockRegex = /```([\s\S]*?)```/g;
  formattedText = formattedText.replace(codeBlockRegex, (match, code) => {
    return `<pre><code>${code.trim()}</code></pre>`;
  });

  responseText.innerHTML = formattedText;
}

function clearSessionAndResetUI() {
  // Deletes memory
  aiSearchInput.value = "";
  responseText.innerHTML = "";
  answerViewport.classList.add("hidden");
}

// 4. Shortcuts
aiSearchInput.addEventListener("keydown", (e) =>  {
  if (e.key === "Enter") {
    const promptValue = aiSearchInput.value.trim();
    if (promptValue !== "") {
      streamAiResponse(promptValue);
    }
  }
  else if (e.key === "Escape") {
    clearSessionAndResetUI();
  }
});

document.addEventListener("click", (e) => {
  if (!searchPalette.contains(e.target)) {
    clearSessionAndResetUI();
  }
});