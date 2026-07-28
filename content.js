(function () {
  const pathParts = location.pathname.split('/');
  const pageId = pathParts[pathParts.length - 1] || 'default';
  const storageKey = `checklist_status_${pageId}`;

  // 初期化ロード
  loadAndApplyState();

  // 状態のロードと適用
  function loadAndApplyState() {
    chrome.storage.local.get([storageKey], (result) => {
      const savedData = result[storageKey] || {};
      restoreState(savedData);
    });
  }

  // チェックボックスの状態復元＆イベント登録
  function restoreState(savedData) {
    const rows = document.querySelectorAll('table tbody tr');

    rows.forEach((row) => {
      const indexTd = row.querySelector('td:nth-child(1)');
      if (!indexTd) return;
      const index = indexTd.textContent.trim();

      const receiveCheck = row.querySelector('input#receive');
      const returnCheck = row.querySelector('input#return');

      if (receiveCheck) {
        receiveCheck.checked = savedData[`${index}_receive`] || false;
        receiveCheck.onchange = () => saveState(index, 'receive', receiveCheck.checked);
      }
      if (returnCheck) {
        returnCheck.checked = savedData[`${index}_return`] || false;
        returnCheck.onchange = () => saveState(index, 'return', returnCheck.checked);
      }
    });
  }

  // チェック状態を個別に保存
  function saveState(itemIndex, type, isChecked) {
    chrome.storage.local.get([storageKey], (result) => {
      const currentData = result[storageKey] || {};
      currentData[`${itemIndex}_${type}`] = isChecked;
      chrome.storage.local.set({ [storageKey]: currentData });
    });
  }

  // ポップアップからの削除通知（refresh）を受け取ったら画面を再読み込み・再適用する
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'refresh') {
      loadAndApplyState();
    }
  });
})();