// ランダムキャラクターメーカー（キャラクターガチャ）
// STEP1: 画面構成のみ。抽選・ロック・ON/OFF・コピーの処理は後続ステップで実装する。
// カテゴリと項目はこの定義から生成する。抽選データは後続ステップで data/ に追加する。

const RM_ICONS = {
  dice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.6" cy="8.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="8.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="15.4" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="15.4" r="1.15" fill="currentColor" stroke="none"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z"/><path d="M14.5 6.5l3 3"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
  switch: '<span class="switch-track demo-on" aria-hidden="true"></span>'
};

// toggle: ON/OFFスイッチを持つ項目 / standard: 抽選ボタンの代わりに標準設定ボタンを置く項目
const RM_CATEGORIES = [
  { id: 'basic', label: '基本情報', items: [
    { id: 'species', label: '種族' },
    { id: 'appearance', label: '外見傾向' },
    { id: 'age', label: '年齢区分' }
  ]},
  { id: 'hair', label: '髪', items: [
    { id: 'length', label: '髪の長さ' },
    { id: 'style', label: '髪型' },
    { id: 'bangs', label: '前髪' },
    { id: 'texture', label: '髪質' },
    { id: 'baseColor', label: 'ベースカラー' },
    { id: 'specialColor', label: '特殊カラー', toggle: true },
    { id: 'extraColor', label: '追加カラー' }
  ]},
  { id: 'eyes', label: '瞳', items: [
    { id: 'shape', label: '目の形' },
    { id: 'baseColor', label: 'ベースカラー' },
    { id: 'specialColor', label: '特殊カラー', toggle: true },
    { id: 'extraColor', label: '追加カラー' },
    { id: 'pupil', label: '瞳孔の形', toggle: true },
    { id: 'eyelashes', label: 'まつ毛' },
    { id: 'effect', label: '特殊効果', toggle: true }
  ]},
  { id: 'body', label: '体格・身体的特徴', items: [
    { id: 'height', label: '身長' },
    { id: 'build', label: '体型' },
    { id: 'skin', label: '肌の色' },
    { id: 'face', label: '顔立ち' },
    { id: 'extraFeature', label: '追加の身体的特徴', toggle: true },
    { id: 'speciesFeature', label: '種族固有の身体的特徴', toggle: true, standard: true }
  ]},
  { id: 'outfit', label: '衣装', items: [
    { id: 'genre', label: 'ファッションジャンル' },
    { id: 'world', label: '世界観' },
    { id: 'silhouette', label: 'シルエット' },
    { id: 'mainColor', label: 'メインカラー' },
    { id: 'subColor', label: 'サブカラー' },
    { id: 'accentColor', label: 'アクセントカラー', toggle: true },
    { id: 'decorationType', label: '装飾の種類', toggle: true },
    { id: 'decorationAmount', label: '装飾の量' }
  ]}
];

function rmItemHtml(cat, item) {
  const id = 'rm-' + cat.id + '-' + item.id;
  const toggle = item.toggle
    ? '<label class="switch"><input type="checkbox" id="' + id + '-toggle" checked disabled aria-label="' + item.label + 'のON/OFF"><span class="switch-track"></span></label>'
    : '';
  const drawButton = item.standard
    ? '<button type="button" class="rm-standard" disabled title="種族の標準設定を適用" aria-label="種族の標準設定を適用">標準設定</button>'
    : '<button type="button" class="icon-btn rm-draw" disabled title="抽選" aria-label="' + item.label + 'を抽選">' + RM_ICONS.dice + '</button>';
  return '<div class="rm-item" data-category="' + cat.id + '" data-item="' + item.id + '">'
    + '<div class="rm-item-head"><label for="' + id + '">' + item.label + '</label>' + toggle + '</div>'
    + '<div class="rm-item-row"><input type="text" id="' + id + '" autocomplete="off">'
    + drawButton
    + '<button type="button" class="icon-btn rm-lock" disabled title="ロック" aria-label="' + item.label + 'をロック">' + RM_ICONS.lock + '</button>'
    + '</div></div>';
}

function rmCategoryHtml(cat) {
  return '<div class="card rm-category" data-category="' + cat.id + '" data-label="' + cat.label + '">'
    + '<div class="rm-cat-head"><h2>' + cat.label + '</h2><div class="rm-cat-actions">'
    + '<button type="button" class="icon-btn rm-cat-draw" disabled title="カテゴリ内一括抽選" aria-label="' + cat.label + 'を一括抽選">' + RM_ICONS.dice + '</button>'
    + '<button type="button" class="icon-btn rm-cat-lock" disabled title="カテゴリ内一括ロック・解除" aria-label="' + cat.label + 'を一括ロック・解除">' + RM_ICONS.lock + '</button>'
    + '<button type="button" class="icon-btn rm-cat-toggle" title="折りたたみ・展開" aria-expanded="true" aria-label="' + cat.label + 'を折りたたむ">' + RM_ICONS.chevron + '</button>'
    + '</div></div>'
    + '<div class="rm-cat-body">' + cat.items.map(item => rmItemHtml(cat, item)).join('') + '</div>'
    + '</div>';
}

// 使い方のアイコンは操作ボタンと同じものを差し込む
document.querySelectorAll('#random .howto-icon[data-icon]').forEach(el => {
  el.innerHTML = RM_ICONS[el.dataset.icon] || '';
});

document.getElementById('randomCategories').innerHTML = RM_CATEGORIES.map(rmCategoryHtml).join('');

// カテゴリの折りたたみ・展開（STEP1で動作するのはここまで）
document.querySelectorAll('.rm-cat-toggle').forEach(btn => {
  btn.onclick = () => {
    const cat = btn.closest('.rm-category');
    const collapsed = cat.classList.toggle('collapsed');
    btn.setAttribute('aria-expanded', String(!collapsed));
    btn.setAttribute('aria-label', cat.dataset.label + (collapsed ? 'を展開する' : 'を折りたたむ'));
  };
});
