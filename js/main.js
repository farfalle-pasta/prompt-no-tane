// 共通処理：タブ切り替えとコピー
// 新しいメーカーを追加するときは、index.html に nav のボタン（data-tab）と
// 同じ id の section を足し、専用の js ファイルをこの後に読み込む。
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button').forEach(x=>x.classList.remove('active'));document.querySelectorAll('section').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.getElementById(b.dataset.tab).classList.add('active')});

async function copyOut(id){await navigator.clipboard.writeText(document.getElementById(id).textContent);alert('コピーしました')}
