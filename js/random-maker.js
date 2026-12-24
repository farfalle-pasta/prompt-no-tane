// ランダムキャラクターメーカー
// STEP1: 画面構成 / STEP5: 基本抽選・手動編集
// ロック・ON/OFF（STEP6）、依存関係の詳細制御（STEP7）、コピー（STEP8）は未実装。
// カテゴリと項目はこの定義から生成し、抽選候補は data/ のJSONから読み込む。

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

// ===== STEP5: 基本抽選・手動編集 =====

const RM_DATA_FILES = {
  species: 'data/species.json',
  basic: 'data/basic.json',
  colors: 'data/colors.json',
  hair: 'data/hair.json',
  eyes: 'data/eyes.json',
  body: 'data/body.json',
  fashion: 'data/fashion.json'
};
let RM_DATA = null;

// 項目の状態。locked / enabled / disabledByCondition はSTEP6・7で使う（現在は初期値のまま）。
// basic-species の状態には categoryId（大分類id）も持たせる。
const RM_STATE = {};
RM_CATEGORIES.forEach(cat => cat.items.forEach(item => {
  RM_STATE[cat.id + '-' + item.id] = {
    value: '', candidateId: null, locked: false, enabled: true, disabledByCondition: false
  };
}));

function rmInput(key) { return document.getElementById('rm-' + key); }
function rmValue(key) { return rmInput(key).value; }

function rmSetItem(key, value, candidateId, extra) {
  rmInput(key).value = value;
  Object.assign(RM_STATE[key], { value: value, candidateId: candidateId || null }, extra || {});
}

// 共通抽選処理（均等抽選・重み付き抽選。前回と同じ結果も許可する）
function rmPickUniform(list) { return list[Math.floor(Math.random() * list.length)]; }
function rmPickWeighted(list) {
  // weightが0の候補は選ばれない（weight未設定の候補は1として扱う）
  const weightOf = x => (x.weight != null ? x.weight : 1);
  const total = list.reduce((sum, x) => sum + weightOf(x), 0);
  let r = Math.random() * total;
  for (const x of list) { r -= weightOf(x); if (r < 0) return x; }
  return list[list.length - 1];
}
function rmDrawFrom(list, weighted) {
  const picked = weighted ? rmPickWeighted(list) : rmPickUniform(list);
  return { value: picked.label, candidateId: picked.id };
}
function rmDrawColor(excludeValues) {
  const list = RM_DATA.colors.colors.filter(c => !excludeValues.includes(c.label));
  return rmDrawFrom(list, false);
}

// 種族の表示名（亜人・擬人化は接尾辞を付ける）と、入力値からの解決
function rmSpeciesDisplayLabel(category, species) {
  if (category.id === 'demiHuman') return species.label + 'の亜人';
  if (category.id === 'personification') return species.label + 'の擬人化';
  return species.label;
}
function rmResolveSpecies(value) {
  const v = (value || '').trim();
  if (!v || !RM_DATA) return null;
  for (const category of RM_DATA.species.categories) {
    for (const species of category.species) {
      if (v === rmSpeciesDisplayLabel(category, species) || v === species.label) {
        return { category: category, species: species };
      }
    }
  }
  return null;
}

// 種族固有の身体的特徴へ標準設定を適用する。適用できない場合は既存値を変更しない。
function rmApplyStandardFeature(silent) {
  const resolved = rmResolveSpecies(rmValue('basic-species'));
  if (!resolved) {
    if (!silent) alert('現在の種族が登録済みの種族と一致しないため、標準設定を適用できません。');
    return false;
  }
  rmSetItem('body-speciesFeature', resolved.species.feature, null);
  return true;
}

// 項目ごとの抽選処理。戻り値は {value, candidateId}、nullの場合は変更しない。
const RM_DRAWERS = {
  'basic-species': function () {
    const category = rmPickWeighted(RM_DATA.species.categories);
    const species = rmPickUniform(category.species);
    return {
      value: rmSpeciesDisplayLabel(category, species),
      candidateId: species.id,
      categoryId: category.id,
      after: function () { rmApplyStandardFeature(true); }
    };
  },
  'basic-appearance': () => rmDrawFrom(RM_DATA.basic.appearance, true),
  'basic-age': () => rmDrawFrom(RM_DATA.basic.age, true),

  'hair-length': () => rmDrawFrom(RM_DATA.hair.length, false),
  'hair-style': function () {
    const length = RM_DATA.hair.length.find(x => x.label === rmValue('hair-length').trim());
    const list = length
      ? RM_DATA.hair.style.filter(s => s.lengths.includes(length.id))
      : RM_DATA.hair.style;
    return rmDrawFrom(list, false);
  },
  'hair-bangs': () => rmDrawFrom(RM_DATA.hair.bangs, false),
  'hair-texture': () => rmDrawFrom(RM_DATA.hair.texture, false),
  'hair-baseColor': () => rmDrawColor([rmValue('hair-extraColor').trim()]),
  'hair-specialColor': () => rmDrawFrom(RM_DATA.hair.specialColor, true),
  'hair-extraColor': () => rmDrawColor([rmValue('hair-baseColor').trim()]),

  'eyes-shape': () => rmDrawFrom(RM_DATA.eyes.shape, false),
  'eyes-baseColor': () => rmDrawColor([rmValue('eyes-extraColor').trim()]),
  'eyes-specialColor': () => rmDrawFrom(RM_DATA.eyes.specialColor, true),
  'eyes-extraColor': () => rmDrawColor([rmValue('eyes-baseColor').trim()]),
  'eyes-pupil': () => rmDrawFrom(RM_DATA.eyes.pupil, true),
  'eyes-eyelashes': () => rmDrawFrom(RM_DATA.eyes.eyelashes, true),
  'eyes-effect': () => rmDrawFrom(RM_DATA.eyes.effect, true),

  'body-height': () => rmDrawFrom(RM_DATA.body.height, true),
  'body-build': () => rmDrawFrom(RM_DATA.body.build, true),
  'body-skin': function () {
    const resolved = rmResolveSpecies(rmValue('basic-species'));
    const weights = resolved
      ? RM_DATA.body.skin.groupWeights[resolved.category.id]
      : { human: 80, nonHuman: 20 };
    const group = rmPickWeighted(
      RM_DATA.body.skin.groups.map(g => ({ id: g.id, weight: weights[g.id] })));
    return rmDrawFrom(
      RM_DATA.body.skin.candidates.filter(c => c.group === group.id), false);
  },
  'body-face': () => rmDrawFrom(RM_DATA.body.face, false),
  'body-extraFeature': () => rmDrawFrom(RM_DATA.body.extraFeature, true),
  // 一括抽選では標準設定の適用がこの項目の「抽選」にあたる（適用できない場合は変更しない）
  'body-speciesFeature': function () { rmApplyStandardFeature(true); return null; },

  'outfit-genre': () => rmDrawFrom(RM_DATA.fashion.genre, false),
  'outfit-world': () => rmDrawFrom(RM_DATA.fashion.world, false),
  'outfit-silhouette': () => rmDrawFrom(RM_DATA.fashion.silhouette, false),
  'outfit-mainColor': () => rmDrawColor(
    [rmValue('outfit-subColor').trim(), rmValue('outfit-accentColor').trim()]),
  'outfit-subColor': () => rmDrawColor(
    [rmValue('outfit-mainColor').trim(), rmValue('outfit-accentColor').trim()]),
  'outfit-accentColor': function () {
    const presence = rmPickWeighted(RM_DATA.fashion.accentColor.presence);
    if (presence.id === 'noColor') return { value: presence.label, candidateId: presence.id };
    return rmDrawColor(
      [rmValue('outfit-mainColor').trim(), rmValue('outfit-subColor').trim()]);
  },
  'outfit-decorationType': () => rmDrawFrom(RM_DATA.fashion.decorationType, true),
  'outfit-decorationAmount': () => rmDrawFrom(RM_DATA.fashion.decorationAmount, true)
};

function rmDrawItem(key) {
  const result = RM_DRAWERS[key]();
  if (result) {
    const extra = result.categoryId ? { categoryId: result.categoryId } : {};
    rmSetItem(key, result.value, result.candidateId, extra);
    if (result.after) result.after();
  }
}
function rmDrawCategory(catId) {
  const cat = RM_CATEGORIES.find(c => c.id === catId);
  cat.items.forEach(item => rmDrawItem(cat.id + '-' + item.id));
}
function rmDrawAll() {
  RM_CATEGORIES.forEach(cat => rmDrawCategory(cat.id));
}

// 手動編集の同期：入力値を正式な設定値として保持し、候補と一致すればidを対応付ける
function rmCandidateList(key) {
  const colors = RM_DATA.colors.colors;
  switch (key) {
    case 'basic-appearance': return RM_DATA.basic.appearance;
    case 'basic-age': return RM_DATA.basic.age;
    case 'hair-length': return RM_DATA.hair.length;
    case 'hair-style': return RM_DATA.hair.style;
    case 'hair-bangs': return RM_DATA.hair.bangs;
    case 'hair-texture': return RM_DATA.hair.texture;
    case 'hair-specialColor': return RM_DATA.hair.specialColor;
    case 'hair-baseColor': case 'hair-extraColor':
    case 'eyes-baseColor': case 'eyes-extraColor':
    case 'outfit-mainColor': case 'outfit-subColor': return colors;
    case 'outfit-accentColor': return colors.concat([{ id: 'noColor', label: 'なし' }]);
    case 'eyes-shape': return RM_DATA.eyes.shape;
    case 'eyes-specialColor': return RM_DATA.eyes.specialColor;
    case 'eyes-pupil': return RM_DATA.eyes.pupil;
    case 'eyes-eyelashes': return RM_DATA.eyes.eyelashes;
    case 'eyes-effect': return RM_DATA.eyes.effect;
    case 'body-height': return RM_DATA.body.height;
    case 'body-build': return RM_DATA.body.build;
    case 'body-skin': return RM_DATA.body.skin.candidates;
    case 'body-face': return RM_DATA.body.face;
    case 'body-extraFeature': return RM_DATA.body.extraFeature;
    case 'outfit-genre': return RM_DATA.fashion.genre;
    case 'outfit-world': return RM_DATA.fashion.world;
    case 'outfit-silhouette': return RM_DATA.fashion.silhouette;
    case 'outfit-decorationType': return RM_DATA.fashion.decorationType;
    case 'outfit-decorationAmount': return RM_DATA.fashion.decorationAmount;
    default: return null; // basic-species（別処理）/ body-speciesFeature（自由入力）
  }
}
function rmSyncManualInput(key) {
  const value = rmValue(key);
  const state = RM_STATE[key];
  state.value = value;
  if (key === 'basic-species') {
    const resolved = rmResolveSpecies(value);
    state.candidateId = resolved ? resolved.species.id : null;
    state.categoryId = resolved ? resolved.category.id : null;
    return;
  }
  const list = rmCandidateList(key);
  const matched = list ? list.find(x => x.label === value.trim()) : null;
  state.candidateId = matched ? matched.id : null;
}

// データ読み込みとボタン有効化
function rmEnableDrawButtons() {
  document.querySelectorAll(
    '#random .rm-draw, #random .rm-cat-draw, #random .rm-standard, #randomDrawAll')
    .forEach(btn => { btn.disabled = false; });
}
function rmShowLoadError() {
  const card = document.querySelector('#random .card');
  const p = document.createElement('p');
  p.className = 'small';
  p.style.color = '#B03060';
  p.style.fontWeight = '700';
  p.textContent = '抽選データの読み込みに失敗しました。ページを再読み込みしてください。';
  card.insertBefore(p, card.firstChild);
}

// ボタンの接続（データ読み込み前は無効状態のため押せない）
document.querySelectorAll('#random .rm-item').forEach(el => {
  const key = el.dataset.category + '-' + el.dataset.item;
  const drawBtn = el.querySelector('.rm-draw');
  if (drawBtn) drawBtn.onclick = () => rmDrawItem(key);
  const standardBtn = el.querySelector('.rm-standard');
  if (standardBtn) standardBtn.onclick = () => rmApplyStandardFeature(false);
  rmInput(key).addEventListener('input', () => { if (RM_DATA) rmSyncManualInput(key); });
});
document.querySelectorAll('#random .rm-category').forEach(el => {
  el.querySelector('.rm-cat-draw').onclick = () => rmDrawCategory(el.dataset.category);
});
document.getElementById('randomDrawAll').onclick = rmDrawAll;

Promise.all(Object.entries(RM_DATA_FILES).map(([name, path]) =>
  fetch(path)
    .then(r => { if (!r.ok) throw new Error(path + ': ' + r.status); return r.json(); })
    .then(data => [name, data])
)).then(entries => {
  RM_DATA = Object.fromEntries(entries);
  // 読み込み前に入力されていた内容があれば状態へ同期する
  Object.keys(RM_STATE).forEach(rmSyncManualInput);
  rmEnableDrawButtons();
}).catch(err => {
  console.error(err);
  rmShowLoadError();
});
