document.getElementById('rewriteBtn').onclick = async function() {
  const input = document.getElementById('inputText').value.trim();
  const resultDiv = document.getElementById('result');
  const copyBtn = document.getElementById('copyBtn');
  resultDiv.style.display = 'none';
  copyBtn.style.display = 'none';
  if (!input) {
    resultDiv.textContent = 'Please enter some text.';
    resultDiv.style.display = 'block';
    return;
  }
  resultDiv.textContent = 'Correcting...';
  resultDiv.style.display = 'block';
  try {
    const response = await fetch('http://localhost:3000/api/generate', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        model: 'ifioravanti/mistral-grammar-checker:latest',
        prompt: `Correct grammar and spelling. Return only the corrected sentence. Do not explain.\n${input}`
      })
    });
    if (!response.ok) throw new Error('Ollama error: ' + response.status);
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
        buffer = lines.pop();
        for (const line of lines) {
          if (line.trim()) {
            try {
              const obj = JSON.parse(line);
              if (obj.response) result += obj.response;
            } catch {}
          }
        }
      }
    }
    const lines = result.split('\n').map(l => l.trim()).filter(Boolean);
    const output = lines[0] || input;
    resultDiv.textContent = output;
    resultDiv.style.display = 'block';
    copyBtn.style.display = 'inline-block';
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(output);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1200);
    };
  } catch (err) {
    resultDiv.textContent = 'Error: ' + (err.message || err);
    resultDiv.style.display = 'block';
  }
};