// Browser-only optional generative AI. It does not call a paid inference API.
const $ = (id) => document.getElementById(id);
let generator = null;
const setStatus = (message) => { $('aiStatus').textContent = message; };
$('loadAiBtn').addEventListener('click', async () => {
  const btn = $('loadAiBtn'); btn.disabled = true;
  setStatus('正在載入 Transformers.js 與模型；首次可能需下載數百 MB 以上資料。');
  try {
    const { pipeline } = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
    generator = await pipeline('text-generation', 'onnx-community/Qwen2.5-0.5B-Instruct', {
      device: 'wasm', dtype: 'q4',
      progress_callback: p => { if(p.status === 'progress') setStatus(`下載模型：${p.file || ''} ${Math.round(p.progress||0)}%`); }
    });
    setStatus('本機生成模型已載入。使用 CPU 推論可能需要較長時間。');
    $('generateBtn').disabled = false;
    btn.textContent = '模型已載入';
  } catch(e) {
    setStatus('模型載入失敗：'+String(e.message||e)+'。可改用圖片 OCR、單字收藏與測驗。');
    btn.disabled = false;
  }
});
$('generateBtn').addEventListener('click', async () => {
  if(!generator) return;
  const words = window.KotobaApp?.getWords().slice(0,6) || [];
  if(!words.length) return alert('請先收藏至少一個單字');
  const scene = $('scene').value;
  const wordText = words.map(w=>`${w.word}（${w.reading}：${w.meaning}）`).join('、');
  const prompt = `你是一位日文老師。請根據以下學習情境和單字，用繁體中文回答。情境：${scene}。單字：${wordText}。請產生 3 個自然且簡短的日文例句，每句附假名與繁體中文翻譯，再提供一段 2 回合的情境對話。避免使用未確認的事實。請盡量使用指定單字。`;
  $('promptPreview').textContent = prompt;
  $('generateBtn').disabled=true;
  $('aiOutput').textContent='模型正在本機生成，請保持分頁開啟…';
  try {
    const input = [{role:'system',content:'你是教初學者的日語老師，簡潔、正確、使用繁體中文。'}, {role:'user',content:prompt}];
    const result = await generator(input, {max_new_tokens:240, do_sample:false});
    const out = result?.[0]?.generated_text;
    const output = Array.isArray(out) ? out.at(-1)?.content : typeof out === 'string' ? out.replace(/^.*?assistant\s*[:：]/s,'') : JSON.stringify(out);
    $('aiOutput').textContent = output || '模型未輸出內容，請再試一次。';
  } catch(e) { $('aiOutput').textContent='生成失敗：'+String(e.message||e); }
  finally { $('generateBtn').disabled=false; }
});
