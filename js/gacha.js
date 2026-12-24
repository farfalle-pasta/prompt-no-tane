// キーワードガチャの処理。抽選候補は data/gacha.json から読み込む。
let GACHA_DATA=null;
fetch('data/gacha.json').then(r=>r.json()).then(d=>{GACHA_DATA=d}).catch(e=>console.error(e));
let lastGacha=[];let history=[];
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function drawGachaSet(){if(!GACHA_DATA){alert('データを読み込んでいます。少し待ってからもう一度押してください');return}lastGacha=GACHA_DATA.categories.map(c=>pick(c.keywords));const text=lastGacha.join('\n');document.getElementById('gachaOut').textContent=text;history.unshift(lastGacha.join('、'));document.getElementById('gachaHistory').textContent=history.join('\n')}
function sendGacha(target){if(!lastGacha.length){alert('先にガチャを引いてください');return}document.getElementById(target+'Kw').value=lastGacha.join('、');document.querySelector(`nav button[data-tab="${target}"]`).click();alert(target==='costume'?'衣装メーカーのキーワード欄にセットしました':'構図メーカーのキーワード欄にセットしました')}
