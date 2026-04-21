chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "ollama-rewrite",
    title: "Rewrite with Ollama",
    contexts: ["editable"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  console.log('[Ollama Extension] Context menu clicked', info, tab);
  if (info.menuItemId === "ollama-rewrite") {
    // Ask content script for selected text
    chrome.tabs.sendMessage(tab.id, {type: 'GET_SELECTED_TEXT'}, (response) => {
      console.log('[Ollama Extension] Content script response:', response);
      if (response && response.selectedText) {
        const selectedText = response.selectedText;
        console.log('[Ollama Extension] Selected text:', selectedText);
        fetchOllamaRewrite(selectedText).then(rewritten => {
          console.log('[Ollama Extension] Rewritten text:', rewritten);
          if (!rewritten || rewritten.trim() === '' || rewritten.trim() === selectedText.trim()) {
            chrome.scripting.executeScript({
              target: {tabId: tab.id},
              func: () => alert('Ollama did not return a rewritten result. Check the background console for errors.')
            });
          } else {
            // Replace selected text directly
            chrome.tabs.sendMessage(tab.id, {type: 'REPLACE_SELECTED_TEXT', newText: rewritten});
          }
        }).catch(err => {
          console.error('[Ollama Extension] Error in fetchOllamaRewrite:', err);
          chrome.scripting.executeScript({
            target: {tabId: tab.id},
            func: () => alert('Ollama error: ' + (err && err.message ? err.message : err))
          });
        });
      } else {
        chrome.scripting.executeScript({
          target: {tabId: tab.id},
          func: () => alert('No text selected or unable to get selected text.')
        });
      }
    });
  }
});



async function fetchOllamaRewrite(text) {
  const prompt = `Correct grammar and spelling. Return only the corrected sentence. Do not explain.\n${text}`;
  console.log('[Ollama Extension] fetchOllamaRewrite called with:', text);
  console.log('[Ollama Extension] Prompt sent to Ollama:', prompt);
  try {
    const response = await fetch('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({model: 'ifioravanti/mistral-grammar-checker:latest', prompt})
    });
    console.log('[Ollama Extension] Fetch response:', response);
    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
    }
    // Read the response as a stream of JSON lines
    const reader = response.body.getReader();
    let result = '';
    let decoder = new TextDecoder();
    let done = false;
    let buffer = '';
    while (!done) {
      const { value, done: doneReading } = await reader.read();
      done = doneReading;
      if (value) {
        buffer += decoder.decode(value, { stream: true });
        let lines = buffer.split('\n');
        buffer = lines.pop(); // last line may be incomplete
        for (const line of lines) {
          if (line.trim()) {
            try {
              const obj = JSON.parse(line);
              if (obj.response) result += obj.response;
            } catch (e) {
              // ignore JSON parse errors for incomplete lines
            }
          }
        }
      }
    }
    // Debug: log the full result
    console.log('[Ollama Extension] Ollama full result:', result);
    const lines = result.split('\n').map(l => l.trim()).filter(Boolean);
    console.log('[Ollama Extension] Ollama first non-empty line:', lines[0] || text);
    return lines[0] || text;
  } catch (err) {
    console.error('[Ollama Extension] Ollama error (fetchOllamaRewrite):', err);
    chrome.scripting && chrome.scripting.executeScript({
      target: {tabId: (await getActiveTabId())},
      func: () => alert('Ollama error: ' + (err && err.message ? err.message : err) + '\nMake sure the Ollama server is running and the model name is correct.')
    });
    return text;
  }
}

// Helper to get the active tab id for error alerts
async function getActiveTabId() {
  return new Promise((resolve) => {
    chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
      resolve(tabs[0]?.id);
    });
  });
}


