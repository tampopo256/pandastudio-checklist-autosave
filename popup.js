// 「このページの記録を消去」ボタン
document.getElementById('clear-current').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (tab && tab.url) {
    const url = new URL(tab.url);
    const pathParts = url.pathname.split('/');
    const pageId = pathParts[pathParts.length - 1] || 'default';
    const storageKey = `checklist_status_${pageId}`;

    if (confirm('現在開いているページの記録を削除しますか？')) {
      chrome.storage.local.remove([storageKey], () => {
        // ページ側に削除通知を送って表示を更新
        chrome.tabs.sendMessage(tab.id, { action: 'refresh' });
        alert('このページの記録を消去しました。');
      });
    }
  }
});

// 「すべての記録を全消去」ボタン
document.getElementById('clear-all').addEventListener('click', async () => {
  if (confirm('【注意】これまでに保存された「すべての注文ページ」のチェック記録を完全に削除しますか？')) {
    chrome.storage.local.clear(() => {
      // 現在開いているタブにも通知
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]) {
          chrome.tabs.sendMessage(tabs[0].id, { action: 'refresh' });
        }
      });
      alert('すべての記録を全消去しました。');
    });
  }
});