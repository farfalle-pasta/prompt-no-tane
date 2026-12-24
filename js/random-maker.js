// ランダムキャラクターメーカー
// STEP1: 画面構成 / STEP5: 基本抽選・手動編集 / STEP6: ロック・ON/OFF
// STEP7: 条件付き抽選・依存関係 / STEP8: コピー機能・AI向け指示文
// カテゴリと項目はこの定義から生成し、抽選候補は data/ のJSONから読み込む。

const RM_ICONS = {
  dice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.6" cy="8.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="8.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.6" cy="15.4" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="15.4" r="1.15" fill="currentColor" stroke="none"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0"/></svg>',
  lockClosed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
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
    + '</div><p class="rm-note" hidden></p></div>';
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

// 項目の状態。locked（STEP6）/ enabled＝ユーザーによるON/OFF（STEP6）/
// disabledByCondition＋disableReason＝条件による無効化（STEP7）。ON/OFFとは別に管理する。
// basic-species の状態には categoryId（大分類id）も持たせる。
const RM_STATE = {};
RM_CATEGORIES.forEach(cat => cat.items.forEach(item => {
  RM_STATE[cat.id + '-' + item.id] = {
    value: '', candidateId: null, locked: false, enabled: true,
    disabledByCondition: false, disableReason: ''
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
// 他項目の色を除外条件として集める。OFF・条件無効化中の項目の保存値は現在の設定値として扱わない。
// ロック中の値は現在の設定値として参照する。
function rmColorExclusions(keys) {
  return keys.filter(k => rmIsUsable(k)).map(k => rmValue(k).trim());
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
  const featureState = RM_STATE['body-speciesFeature'];
  if (featureState.locked || !rmIsUsable('body-speciesFeature')) return false;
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
    let categories = RM_DATA.species.categories;
    // 非人間系の肌色がロックされている場合は、人間を抽選候補から除外する
    if (RM_STATE['body-skin'].locked && rmSkinGroup(rmValue('body-skin')) === 'nonHuman') {
      categories = categories.filter(c => c.id !== 'human');
    }
    const category = rmPickWeighted(categories);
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

  'hair-length': function () {
    let list = RM_DATA.hair.length;
    // ロック中の髪型・前髪と両立する長さだけを抽選対象にする
    if (RM_STATE['hair-style'].locked) {
      const style = RM_DATA.hair.style.find(x => x.label === rmValue('hair-style').trim());
      if (style) list = list.filter(x => style.lengths.includes(x.id));
    }
    if (RM_STATE['hair-bangs'].locked) {
      const bangs = RM_DATA.hair.bangs.find(x => x.label === rmValue('hair-bangs').trim());
      if (bangs) {
        list = list.filter(x =>
          !(RM_HAIR_RULES.bangsExcludedByLength[x.id] || []).includes(bangs.id));
      }
    }
    if (list.length === 0) return { conflict: true };
    return rmDrawFrom(list, false);
  },
  'hair-style': function () {
    const length = RM_DATA.hair.length.find(x => x.label === rmValue('hair-length').trim());
    let list = length
      ? RM_DATA.hair.style.filter(s => s.lengths.includes(length.id))
      : RM_DATA.hair.style;
    // ロック中の髪質と両立しない髪型を除外する
    if (RM_STATE['hair-texture'].locked) {
      const texture = RM_DATA.hair.texture.find(x => x.label === rmValue('hair-texture').trim());
      if (texture) {
        list = list.filter(s =>
          !(RM_HAIR_RULES.textureExcludedByStyle[s.id] || []).includes(texture.id));
      }
    }
    if (list.length === 0) return { conflict: true };
    return rmDrawFrom(list, false);
  },
  'hair-bangs': function () {
    const length = RM_DATA.hair.length.find(x => x.label === rmValue('hair-length').trim());
    const excluded = length ? (RM_HAIR_RULES.bangsExcludedByLength[length.id] || []) : [];
    return rmDrawFrom(RM_DATA.hair.bangs.filter(x => !excluded.includes(x.id)), false);
  },
  'hair-texture': function () {
    const style = RM_DATA.hair.style.find(x => x.label === rmValue('hair-style').trim());
    const excluded = style ? (RM_HAIR_RULES.textureExcludedByStyle[style.id] || []) : [];
    return rmDrawFrom(RM_DATA.hair.texture.filter(x => !excluded.includes(x.id)), false);
  },
  'hair-baseColor': () => rmDrawColor(rmColorExclusions(['hair-extraColor'])),
  'hair-specialColor': () => rmDrawFrom(RM_DATA.hair.specialColor, true),
  'hair-extraColor': () => rmDrawColor(rmColorExclusions(['hair-baseColor'])),

  'eyes-shape': () => rmDrawFrom(RM_DATA.eyes.shape, false),
  'eyes-baseColor': () => rmDrawColor(rmColorExclusions(['eyes-extraColor'])),
  'eyes-specialColor': () => rmDrawFrom(RM_DATA.eyes.specialColor, true),
  'eyes-extraColor': () => rmDrawColor(rmColorExclusions(['eyes-baseColor'])),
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
    rmColorExclusions(['outfit-subColor', 'outfit-accentColor'])),
  'outfit-subColor': () => rmDrawColor(
    rmColorExclusions(['outfit-mainColor', 'outfit-accentColor'])),
  'outfit-accentColor': function () {
    const presence = rmPickWeighted(RM_DATA.fashion.accentColor.presence);
    if (presence.id === 'noColor') return { value: presence.label, candidateId: presence.id };
    return rmDrawColor(
      rmColorExclusions(['outfit-mainColor', 'outfit-subColor']));
  },
  'outfit-decorationType': () => rmDrawFrom(RM_DATA.fashion.decorationType, true),
  'outfit-decorationAmount': () => rmDrawFrom(RM_DATA.fashion.decorationAmount, true)
};

// pending: この一括抽選で後から抽選される項目（依存調整で二重に抽選しないため）
function rmDrawItem(key, pending) {
  const state = RM_STATE[key];
  if (state.locked || !rmIsUsable(key)) return;
  const result = RM_DRAWERS[key]();
  if (result && result.conflict) {
    rmWarn('ロック中の項目との競合のため、抽選できませんでした。');
    return;
  }
  if (result) {
    const extra = result.categoryId ? { categoryId: result.categoryId } : {};
    rmSetItem(key, result.value, result.candidateId, extra);
    if (result.after) result.after();
  }
  rmAfterItemChange(key, { manual: false, pending: pending || new Set() });
}
function rmDrawCategory(catId) {
  const cat = RM_CATEGORIES.find(c => c.id === catId);
  const keys = cat.items.map(item => catId + '-' + item.id);
  keys.forEach((key, i) => rmDrawItem(key, new Set(keys.slice(i + 1))));
}
function rmDrawAll() {
  const keys = [];
  RM_CATEGORIES.forEach(cat => cat.items.forEach(item => keys.push(cat.id + '-' + item.id)));
  keys.forEach((key, i) => rmDrawItem(key, new Set(keys.slice(i + 1))));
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
  const state = RM_STATE[key];
  if (state.locked || !rmIsUsable(key)) return;
  const value = rmValue(key);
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

// 手動編集の確定時（change）に依存関係を処理する。入力途中では処理しない。
function rmCommitManualInput(key) {
  if (!RM_DATA) return;
  const state = RM_STATE[key];
  if (state.locked || !rmIsUsable(key)) return;
  rmSyncManualInput(key);
  // 種族を手動編集した場合は標準特徴を適用する（独自入力・空欄では変更しない）
  if (key === 'basic-species') rmApplyStandardFeature(true);
  rmAfterItemChange(key, { manual: true, pending: new Set() });
}

// ===== STEP7: 条件付き抽選・依存関係 =====

// 髪の適合条件（明らかに両立しない組み合わせのみ。後から調整しやすいようここで管理する）
const RM_HAIR_RULES = {
  // 髪の長さid -> 除外する前髪id
  bangsExcludedByLength: { veryShort: ['oneEyeCovered', 'bothEyesCovered', 'longBangs'] },
  // 髪型id -> 除外する髪質id
  textureExcludedByStyle: { sportsCut: ['looseWave', 'strongWave'] }
};

// 現在使用できる項目か（ユーザーOFFでも条件無効化中でもない）
function rmIsUsable(key) {
  const state = RM_STATE[key];
  return state.enabled && !state.disabledByCondition;
}

function rmSkinGroup(label) {
  const found = RM_DATA.body.skin.candidates.find(x => x.label === (label || '').trim());
  return found ? found.group : null;
}

// 競合などの短い通知
let rmWarnTimer = null;
function rmWarn(message) {
  const el = document.getElementById('rmWarning');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(rmWarnTimer);
  rmWarnTimer = setTimeout(() => { el.hidden = true; }, 6000);
}

// 条件による無効化の対象項目と、現在の無効化理由
const RM_CONDITION_TARGETS = [
  'hair-extraColor',
  'eyes-baseColor', 'eyes-specialColor', 'eyes-extraColor', 'eyes-pupil', 'eyes-effect',
  'outfit-decorationAmount'
];
function rmDesiredDisableReasons() {
  const reasons = {};
  RM_CONDITION_TARGETS.forEach(k => { reasons[k] = []; });
  const hairSpecial = RM_STATE['hair-specialColor'];
  if (!hairSpecial.enabled) reasons['hair-extraColor'].push('特殊カラーがOFF');
  else if (rmValue('hair-specialColor').trim() === '単色') reasons['hair-extraColor'].push('単色');
  if (rmValue('eyes-shape').trim() === '糸目') {
    ['eyes-baseColor', 'eyes-specialColor', 'eyes-extraColor', 'eyes-pupil', 'eyes-effect']
      .forEach(k => reasons[k].push('糸目'));
  }
  const eyesSpecial = RM_STATE['eyes-specialColor'];
  if (!eyesSpecial.enabled) reasons['eyes-extraColor'].push('特殊カラーがOFF');
  else if (rmIsUsable('eyes-specialColor') && rmValue('eyes-specialColor').trim() === '単色') {
    reasons['eyes-extraColor'].push('単色');
  }
  const decoration = RM_STATE['outfit-decorationType'];
  if (!decoration.enabled) reasons['outfit-decorationAmount'].push('装飾の種類がOFF');
  else if (rmValue('outfit-decorationType').trim() === '装飾なし') {
    reasons['outfit-decorationAmount'].push('装飾なし');
  }
  return reasons;
}

// 無効化状態を現在の条件に合わせ、復帰した項目を処理する。
// 復帰時の再抽選で条件が変わる場合があるため、解消するまで再評価する。
let rmSyncingConditions = false;
function rmSyncConditions(pending) {
  if (rmSyncingConditions) return; // 外側のループが再評価する
  rmSyncingConditions = true;
  try {
    let guard = 0;
    while (guard++ < 30) {
      const desired = rmDesiredDisableReasons();
      let acted = false;
      for (const key of RM_CONDITION_TARGETS) {
        const state = RM_STATE[key];
        const wantDisabled = desired[key].length > 0;
        const reason = desired[key].join('・');
        if (wantDisabled && !state.disabledByCondition) {
          state.disabledByCondition = true;
          state.disableReason = reason;
          rmRefreshItem(key);
          acted = true;
        } else if (wantDisabled && state.disabledByCondition && state.disableReason !== reason) {
          state.disableReason = reason;
          rmRefreshItem(key);
          acted = true;
        } else if (!wantDisabled && state.disabledByCondition) {
          state.disabledByCondition = false;
          state.disableReason = '';
          rmRefreshItem(key);
          // 復帰処理：ユーザーOFFは維持、ロック中は値とロック状態を復元、
          // 未ロックは適合する候補から再抽選（一括抽選で後から抽選される項目は除く）
          if (state.enabled && !state.locked) {
            if (!pending.has(key)) rmDrawItem(key, pending);
          } else if (state.enabled && state.locked) {
            rmResolveColorConflicts(key, false);
          }
          acted = true;
          break;
        }
      }
      if (!acted) break;
    }
  } finally {
    rmSyncingConditions = false;
  }
}

// 親項目と関連項目の適合ペア。判定できない場合（空欄・独自入力）は両立するものとして扱う。
const RM_DEPENDENT_PAIRS = [
  {
    parent: 'hair-length', child: 'hair-style',
    compatible: function () {
      const length = RM_DATA.hair.length.find(x => x.label === rmValue('hair-length').trim());
      const style = RM_DATA.hair.style.find(x => x.label === rmValue('hair-style').trim());
      if (!length || !style) return true;
      return style.lengths.includes(length.id);
    }
  },
  {
    parent: 'hair-length', child: 'hair-bangs',
    compatible: function () {
      const length = RM_DATA.hair.length.find(x => x.label === rmValue('hair-length').trim());
      const bangs = RM_DATA.hair.bangs.find(x => x.label === rmValue('hair-bangs').trim());
      if (!length || !bangs) return true;
      return !(RM_HAIR_RULES.bangsExcludedByLength[length.id] || []).includes(bangs.id);
    }
  },
  {
    parent: 'hair-style', child: 'hair-texture',
    compatible: function () {
      const style = RM_DATA.hair.style.find(x => x.label === rmValue('hair-style').trim());
      const texture = RM_DATA.hair.texture.find(x => x.label === rmValue('hair-texture').trim());
      if (!style || !texture) return true;
      return !(RM_HAIR_RULES.textureExcludedByStyle[style.id] || []).includes(texture.id);
    }
  },
  {
    parent: 'basic-species', child: 'body-skin',
    compatible: function () {
      const resolved = rmResolveSpecies(rmValue('basic-species'));
      if (!resolved || resolved.category.id !== 'human') return true;
      return rmSkinGroup(rmValue('body-skin')) !== 'nonHuman';
    }
  }
];

function rmAdjustDependents(changedKey, opts) {
  RM_DEPENDENT_PAIRS.forEach(pair => {
    if (pair.parent === changedKey) {
      if (pair.compatible()) return;
      if (!rmIsUsable(pair.child)) return;
      if (RM_STATE[pair.child].locked) {
        // 抽選時は候補制限で回避済み。手動編集で競合した場合はロック値を維持して警告する
        if (opts.manual) rmWarn('ロック中の項目と競合しています。値を確認してください。');
        return;
      }
      if (opts.pending.has(pair.child)) return;
      if (rmValue(pair.child).trim() === '') return; // 空欄は勝手に補完しない
      rmDrawItem(pair.child, opts.pending);
    } else if (pair.child === changedKey && opts.manual) {
      // 関連項目を手動編集して、ロック中の親項目と競合した場合も警告する（入力値は維持）
      if (!pair.compatible() && RM_STATE[pair.parent].locked) {
        rmWarn('ロック中の項目と競合しています。値を確認してください。');
      }
    }
  });
}

// カラーの重複防止。OFF・条件無効化中のカラーは対象に含めない。
const RM_COLOR_GROUPS = [
  ['hair-baseColor', 'hair-extraColor'],
  ['eyes-baseColor', 'eyes-extraColor'],
  ['outfit-mainColor', 'outfit-subColor', 'outfit-accentColor']
];
function rmResolveColorConflicts(changedKey, manual) {
  const group = RM_COLOR_GROUPS.find(g => g.includes(changedKey));
  if (!group || !rmIsUsable(changedKey)) return;
  const value = rmValue(changedKey).trim();
  if (value === '' || value === 'なし') return;
  if (!RM_DATA.colors.colors.some(c => c.label === value)) return; // 独自入力は色として判定しない
  group.filter(k => k !== changedKey).forEach(otherKey => {
    if (!rmIsUsable(otherKey)) return;
    if (rmValue(otherKey).trim() !== value) return;
    const changedState = RM_STATE[changedKey];
    const otherState = RM_STATE[otherKey];
    if (otherState.locked && changedState.locked) {
      rmWarn('ロック中のカラーと重複しています。値を確認してください。');
    } else if (otherState.locked && !changedState.locked) {
      if (manual) {
        // 手動入力した値は置き換えず、ロック値を維持して警告する
        rmWarn('ロック中のカラーと重複しています。値を確認してください。');
      } else {
        rmDrawItem(changedKey, new Set());
      }
    } else if (!otherState.locked) {
      rmDrawItem(otherKey, new Set());
    }
  });
}

// 項目の値が変わった後の共通処理（抽選・手動編集確定・ON復帰）
function rmAfterItemChange(key, opts) {
  rmAdjustDependents(key, opts);
  rmResolveColorConflicts(key, opts.manual);
  rmSyncConditions(opts.pending);
}

// ===== STEP8: コピー機能 =====

// 現在の状態から抽選結果テキストを生成する。状態自体は変更しない。
// 条件による無効化は項目ごと省略（ユーザーOFFと重なっても省略）、
// ユーザーOFFは「使用しない」、空欄は「AIにお任せ」、それ以外は入力内容そのまま。
function rmBuildResultText() {
  const lines = [];
  RM_CATEGORIES.forEach(cat => {
    lines.push('【' + cat.label + '】');
    cat.items.forEach(item => {
      const key = cat.id + '-' + item.id;
      const state = RM_STATE[key];
      if (state.disabledByCondition) return;
      let value;
      if (!state.enabled) {
        value = '使用しない';
      } else {
        const current = rmValue(key);
        value = current.trim() === '' ? 'AIにお任せ' : current;
      }
      lines.push(item.label + '：' + value);
    });
    lines.push('');
  });
  const ng = document.getElementById('randomNg').value;
  const extra = document.getElementById('randomExtra').value;
  lines.push('【NG設定】');
  lines.push(ng.trim() === '' ? 'なし' : ng);
  lines.push('');
  lines.push('【追加要望】');
  lines.push(extra.trim() === '' ? 'なし' : extra);
  return lines.join('\n');
}

// 未確定の手動編集がある項目（入力したがchangeがまだ発火していない）
let rmUncommittedKey = null;

// 編集中の項目があれば、コピー前に手動編集の確定処理を完了させる。
// ボタンを押すとフォーカスが移るため、activeElementではなく未確定の記録で判定する。
function rmCommitFocusedInput() {
  if (rmUncommittedKey) {
    const key = rmUncommittedKey;
    rmUncommittedKey = null;
    rmCommitManualInput(key);
  }
}

async function rmCopyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    alert('コピーしました');
    return;
  } catch (e) {
    // Clipboard APIが使えない環境向けのフォールバック
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand('copy');
      ta.remove();
      if (!copied) throw new Error('copy failed');
      alert('コピーしました');
    } catch (e2) {
      alert('コピーに失敗しました。');
    }
  }
}

function rmCopyAll() {
  rmCommitFocusedInput();
  const tpl = document.getElementById('randomTpl').value;
  rmCopyText(tpl.replace(/\s+$/, '') + '\n\n' + rmBuildResultText());
}
function rmCopyResult() {
  rmCommitFocusedInput();
  rmCopyText(rmBuildResultText());
}

// ===== STEP6: ロック・ON/OFF =====

// 項目ごとのDOM要素（ボタン接続時に登録する）
const RM_ELS = {};

// 状態（locked / enabled）を画面表示へ反映する。入力値そのものは変更しない。
function rmRefreshItem(key) {
  const state = RM_STATE[key];
  const els = RM_ELS[key];
  if (!els) return;
  // OFF・条件無効化中はグレーアウトを優先し、ロック状態は内部に保持したまま表示しない
  const usable = rmIsUsable(key);
  els.item.classList.toggle('locked', state.locked && usable);
  els.item.classList.toggle('is-off', !usable);
  els.input.readOnly = state.locked || !usable;
  if (els.drawBtn) els.drawBtn.disabled = state.locked || !usable;
  if (els.standardBtn) els.standardBtn.disabled = state.locked || !usable;
  els.lockBtn.disabled = !usable;
  els.lockBtn.innerHTML = state.locked ? RM_ICONS.lockClosed : RM_ICONS.lock;
  els.lockBtn.setAttribute('aria-pressed', String(state.locked));
  els.lockBtn.title = state.locked ? 'ロック解除' : 'ロック';
  if (els.toggleInput) {
    els.toggleInput.checked = state.enabled;
    els.toggleInput.disabled = state.disabledByCondition;
  }
  if (els.note) {
    els.note.hidden = !state.disabledByCondition;
    els.note.textContent = state.disabledByCondition
      ? state.disableReason + 'のため使用しません' : '';
  }
  rmRefreshCategoryLock(els.categoryId);
}

// 一括ロックボタンの表示を、操作可能な項目（OFF以外）のロック状況に合わせる
function rmRefreshCategoryLock(catId) {
  const cat = RM_CATEGORIES.find(c => c.id === catId);
  const btn = document.querySelector(
    '.rm-category[data-category="' + catId + '"] .rm-cat-lock');
  if (!btn) return;
  const operable = cat.items
    .map(item => catId + '-' + item.id)
    .filter(key => rmIsUsable(key))
    .map(key => RM_STATE[key]);
  const lockedCount = operable.filter(state => state.locked).length;
  const allLocked = operable.length > 0 && lockedCount === operable.length;
  btn.classList.toggle('all-locked', allLocked);
  btn.classList.toggle('partial', lockedCount > 0 && !allLocked);
  btn.innerHTML = allLocked ? RM_ICONS.lockClosed : RM_ICONS.lock;
  btn.setAttribute('aria-pressed', String(allLocked));
}

function rmToggleLock(key) {
  const state = RM_STATE[key];
  if (!rmIsUsable(key)) return;
  state.locked = !state.locked;
  rmRefreshItem(key);
}

// 操作可能な項目がすべてロック済みなら一括解除、それ以外は一括ロック。OFFの項目は対象外。
function rmToggleCategoryLock(catId) {
  const cat = RM_CATEGORIES.find(c => c.id === catId);
  const keys = cat.items.map(item => catId + '-' + item.id)
    .filter(key => rmIsUsable(key));
  if (keys.length === 0) return;
  const target = !keys.every(key => RM_STATE[key].locked);
  keys.forEach(key => { RM_STATE[key].locked = target; });
  keys.forEach(rmRefreshItem);
}

// データ読み込みとボタン有効化
function rmEnableDrawButtons() {
  document.querySelectorAll(
    '#random .rm-draw, #random .rm-cat-draw, #random .rm-standard, #randomDrawAll,'
    + ' #random .rm-lock, #random .rm-cat-lock, #random .switch input,'
    + ' #randomCopyAll, #randomCopyResult')
    .forEach(btn => { btn.disabled = false; });
  Object.keys(RM_STATE).forEach(rmRefreshItem);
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
  const standardBtn = el.querySelector('.rm-standard');
  const lockBtn = el.querySelector('.rm-lock');
  const toggleInput = el.querySelector('.switch input');
  RM_ELS[key] = {
    item: el, categoryId: el.dataset.category, input: rmInput(key),
    drawBtn: drawBtn, standardBtn: standardBtn, lockBtn: lockBtn,
    toggleInput: toggleInput, note: el.querySelector('.rm-note')
  };
  if (drawBtn) drawBtn.onclick = () => rmDrawItem(key);
  if (standardBtn) standardBtn.onclick = () => rmApplyStandardFeature(false);
  lockBtn.onclick = () => rmToggleLock(key);
  if (toggleInput) {
    toggleInput.onchange = () => {
      // OFFにしても入力値とロック状態は保持し、ONに戻すとそのまま復元される。
      // 復元・OFF化に伴う依存関係（無効化・復帰・カラー重複）も処理する。
      RM_STATE[key].enabled = toggleInput.checked;
      rmRefreshItem(key);
      if (toggleInput.checked) {
        rmAfterItemChange(key, { manual: false, pending: new Set() });
      } else {
        rmSyncConditions(new Set());
      }
    };
  }
  rmInput(key).addEventListener('input', () => {
    if (RM_DATA) rmSyncManualInput(key);
    rmUncommittedKey = key;
  });
  rmInput(key).addEventListener('change', () => {
    if (rmUncommittedKey === key) rmUncommittedKey = null;
    rmCommitManualInput(key);
  });
});
document.querySelectorAll('#random .rm-category').forEach(el => {
  el.querySelector('.rm-cat-draw').onclick = () => rmDrawCategory(el.dataset.category);
  el.querySelector('.rm-cat-lock').onclick = () => rmToggleCategoryLock(el.dataset.category);
});
document.getElementById('randomDrawAll').onclick = rmDrawAll;
document.getElementById('randomCopyAll').onclick = rmCopyAll;
document.getElementById('randomCopyResult').onclick = rmCopyResult;

// 競合などの通知表示欄
const rmWarningEl = document.createElement('p');
rmWarningEl.id = 'rmWarning';
rmWarningEl.className = 'rm-warning';
rmWarningEl.hidden = true;
document.querySelector('#random .card').appendChild(rmWarningEl);

Promise.all(Object.entries(RM_DATA_FILES).map(([name, path]) =>
  fetch(path)
    .then(r => { if (!r.ok) throw new Error(path + ': ' + r.status); return r.json(); })
    .then(data => [name, data])
)).then(entries => {
  RM_DATA = Object.fromEntries(entries);
  // 読み込み前に入力されていた内容があれば状態へ同期する
  Object.keys(RM_STATE).forEach(rmSyncManualInput);
  rmEnableDrawButtons();
  rmSyncConditions(new Set());
}).catch(err => {
  console.error(err);
  rmShowLoadError();
});
