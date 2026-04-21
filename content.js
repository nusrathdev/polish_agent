// Content script for Ollama rewrite extension
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'GET_SELECTED_TEXT') {
    const active = document.activeElement;
    let selectedText = '';
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
      selectedText = active.value.substring(active.selectionStart, active.selectionEnd);
    } else if (active && active.isContentEditable) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        selectedText = sel.toString();
      }
    } else {
      // Fallback: try window selection (for custom editors)
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        selectedText = sel.toString();
      }
    }
    sendResponse({selectedText});
    return true;
  }
  if (request.type === 'REPLACE_SELECTED_TEXT') {
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
      const start = active.selectionStart;
      const end = active.selectionEnd;
      const value = active.value;
      active.value = value.substring(0, start) + request.newText + value.substring(end);
      // Optionally, set the selection to the new text
      active.setSelectionRange(start, start + request.newText.length);
    } else if (active && active.isContentEditable) {
      // For contenteditable, replace the current selection
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        sel.deleteFromDocument();
        sel.getRangeAt(0).insertNode(document.createTextNode(request.newText));
      }
    }
  }
});
// Listen for messages from the background script to show alerts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
	if (request.type === 'OLLAMA_ERROR' && request.message) {
		alert(request.message);
	}
});
