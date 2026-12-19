// Install only in the private HEAD code AFTER pinning the public Web App version.
// The private drain function is intentionally absent from the Apps Script UI's trigger picker.
// Never include this wrapper in the public Web App version.
function drainQueue(e) {
  if(!e || !e.triggerUid) return;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if(!ss || ss.getName() !== '拾光印社 Beta · 私有反馈收件箱') return;
  drainQueue_();
}

// Manual verification from the private editor only, not published Web App v1.
function verifyQueueOnce() { drainQueue_(); }
