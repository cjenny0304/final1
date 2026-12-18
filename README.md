# Kotoba Study｜免費日文情境學習網站

期末專案新版本：不再有圖片上傳或 OCR，使用 GitHub Pages 靜態網站，不需要 Render、Python 伺服器或 API Key。

## 功能
- 依主題與程度搜尋詞彙，新增收藏。
- 自訂單字、修改、刪除、匯入匯出 JSON。
- 單字卡翻面、手動選「記得／再練習」。
- 四選一單字測驗，自動記錄錯題與待複習時間。
- 餐廳、車站、商店、飯店情境挑戰（人工編寫的題目，並非 AI 動態生成）。
- 選用本機 Qwen2.5-0.5B-Instruct 生成式 AI 例句（首次需要下載模型，依瀏覽器硬體支援而定）。
- 學習統計：收藏數量、待複習、測驗正確率、連續學習天數。

## 部署（沒有隱藏檔案）
將 `index.html`、`styles.css`、`words.js`、`missions.js`、`app.js`、`ai.js` 這六個檔案直接上傳到 GitHub repository 最外層。Repository → Settings → Pages → Deploy from a branch → main → /(root) → Save。

## 注意
單字收藏與紀錄使用 localStorage，只有同一個瀏覽器才會保留；可匯出 JSON 備份單字，但進度紀錄目前不包含在備份中。原先 `kotoba-lens-free-words-v1` 的收藏若仍在同一網域、同一瀏覽器，會嘗試讀入新版本。

本機 Qwen 功能是生成式 AI；主題詞庫、情境題庫和測驗邏輯均為預先整理資料或傳統 JavaScript，不應在報告中誤稱 AI 生成。模型輸出需人工校對。未提供帳號系統，沒有跨裝置同步。
