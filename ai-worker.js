// Kotoba Study — optional local AI in a dedicated Web Worker.
// No paid API or personal data is sent to a custom server. The model is downloaded from Hugging Face CDN.
let generator = null;
let busy = false;
function send(type, payload = {}) { self.postMessage({type, ...payload}); }
self.onmessage = async (event) => {
  const {type, prompt, scene} = event.data || {};
  if(type === 'load') {
    if (busy || generator) return;
    busy = true;
    send('status', {message:'正在下載或載入本機模型…'});
    try {
      const {pipeline} = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
      generator = await pipeline('text-generation', 'onnx-community/Qwen2.5-0.5B-Instruct', {
        device:'wasm', dtype:'q4',
        progress_callback:p => {
          if(p.status === 'progress') send('status', {message:`下載模型：${p.file || ''} ${Math.round(p.progress || 0)}%`});
        }
      });
      send('ready', {message:'模型已載入。推論在獨立背景執行緒中進行。'});
    } catch(e) {
      generator = null;
      send('error', {message:'模型載入失敗：'+String(e.message || e)});
    } finally { busy = false; }
  }
  if(type === 'generate') {
    if(!generator) return send('error', {message:'請先載入模型。'});
    if(busy) return;
    busy = true;
    send('status', {message:'模型正在產生簡短例句（CPU 可能仍需較長時間）…'});
    try {
      const input = [
        {role:'system', content:'你是日文老師。只給一個簡短日文例句和繁體中文翻譯，不要加其他說明。'},
        {role:'user', content:String(prompt || '').slice(0,600)}
      ];
      const result = await generator(input, {max_new_tokens:48, do_sample:false});
      const out = result?.[0]?.generated_text;
      let output = Array.isArray(out) ? out.at(-1)?.content : typeof out === 'string' ? out.replace(/^.*?assistant\s*[:：]/s,'') : JSON.stringify(out);
      send('result', {output: String(output || '模型沒有產生內容。').trim()});
    } catch(e) { send('error', {message:'生成失敗：'+String(e.message || e)}); }
    finally { busy = false; }
  }
};
