// Kotoba Study — local text generation separated from the UI thread.
const $ = id => document.getElementById(id);
let worker = null;
let loaded = false;
let generating = false;
function status(message){ $('aiStatus').textContent = message; }
function initWorker(){
  if(worker) return worker;
  worker = new Worker(new URL('./ai-worker.js', import.meta.url), {type:'module'});
  worker.onmessage = ({data}) => {
    if(data.type === 'status') status(data.message);
    if(data.type === 'ready') {
      loaded = true;
      status(data.message);
      $('loadAiBtn').textContent = '模型已載入';
      $('loadAiBtn').disabled = true;
      $('generateBtn').disabled = false;
    }
    if(data.type === 'result') {
      $('aiOutput').textContent = data.output;
      generating = false;
      $('generateBtn').disabled = false;
      status('例句生成完成。');
    }
    if(data.type === 'error') {
      if(loaded) $('aiOutput').textContent = data.message;
      else {
        status(data.message);
        $('loadAiBtn').disabled = false;
      }
      generating = false;
      $('generateBtn').disabled = !loaded;
    }
  };
  worker.onerror = (event) => {
    const message = event.message || '未知的 Worker 執行錯誤';
    status('本機模型發生錯誤：'+message);
    $('aiOutput').textContent = '無法完成生成。可繼續使用單字卡、測驗與固定情境挑戰。';
    generating = false;
    loaded = false;
    $('loadAiBtn').disabled = false;
    $('generateBtn').disabled = true;
    worker.terminate(); worker = null;
  };
  return worker;
}
$('loadAiBtn').addEventListener('click', () => {
  $('loadAiBtn').disabled = true;
  try { initWorker().postMessage({type:'load'}); }
  catch(e){ status('無法啟動模型：'+String(e.message||e)); $('loadAiBtn').disabled = false; }
});
$('generateBtn').addEventListener('click', () => {
  if(!loaded || generating) return;
  const words = window.KotobaApp?.getWords().slice(0,1) || [];
  if(!words.length) {alert('請先收藏至少一個單字。'); return;}
  const scene = $('scene').value;
  const wordText = `${words[0].word}（${words[0].reading}：${words[0].meaning}）`;
  const prompt = `情境：${scene}。請用「${wordText}」造一句簡單自然的日文例句，再附繁體中文翻譯。只輸出一句例句與一行翻譯。`;
  $('promptPreview').textContent = prompt;
  $('aiOutput').textContent = '正在本機生成簡短例句…';
  $('generateBtn').disabled = true;
  generating = true;
  initWorker().postMessage({type:'generate', prompt});
});
