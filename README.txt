Kotoba Study 本機 AI Web Worker 修正版

用途：減少 Safari/Chrome 在 Qwen CPU 生成時「整個頁面卡住」的問題。

GitHub final1 根目錄必須有：
  index.html / app.js / words.js / missions.js / styles.css
  ai.js (用本資料夾版本覆蓋)
  ai-worker.js (新增)

注意：不需修改 index.html（目前使用 <script type="module" src="ai.js"></script>）。
上傳後請按 Commit changes，等待 GitHub Pages 部署完成，再用新分頁開啟網站。

需要事先收藏至少 1 個單字才可生成。生成只要求一個例句和翻譯，上限 48 tokens。
Web Worker 可避免同步推論阻塞主要 UI 執行緒，但不保證所有 Mac/Safari 設備都能成功完成模型推論，記憶體仍由瀏覽器共享。
模型需要連網下載，這不會觸發付費 API。
如果仍失敗，請在期末簡報誠實標示為本機 AI 受硬體／瀏覽器限制的未完成項目，不要把手寫例句當作模型生成結果。
