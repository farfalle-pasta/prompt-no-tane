// プロンプト置き場の処理。登録データは data/prompts.json から読み込む。
// プロンプトを追加するときは data/prompts.json に項目を足す。
let PUBLIC_PROMPTS=[];
fetch('data/prompts.json').then(r=>r.json()).then(d=>{PUBLIC_PROMPTS=d;renderLib()}).catch(e=>{console.error(e);renderLib()});
function renderLib(){const q=document.getElementById('libSearch').value.toLowerCase(),t=document.getElementById('libType').value;document.getElementById('libList').innerHTML=PUBLIC_PROMPTS.filter(x=>(!t||x.type===t)&&(!q||JSON.stringify(x).toLowerCase().includes(q))).map(x=>`<div class="card"><b>${x.title}</b><div class="type-label">${x.type}</div><pre>${x.prompt}</pre><div class="row"><button data-prompt="${encodeURIComponent(x.prompt)}" onclick="navigator.clipboard.writeText(decodeURIComponent(this.dataset.prompt));alert('コピーしました')">コピー</button></div><p class="tag-head">タグ：</p><p class="tag-list">${(x.tags||[]).join(' / ')}</p></div>`).join('')||'<p class="small">見つかりませんでした</p>'}
