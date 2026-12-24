// The labels in English, Japanese and French. A test checks that each has every key. Add a language by adding a complete set to `WORDS`.

export interface ViewWords {
  group: string;
  angle: string;
  tilt: string;
  roll: string;
  /** The name of the button that tumbles on all three axes. */
  tumble: string;
  /** The name of the row that chooses which axis Auto-turn drives. */
  axis: string;
  autoTurn: string;
  front: string;
  zoom: string;
  zoomOut: string;
  /** No longer shown. The bar's "2×" button was removed when the zoom readout was added, because the readout looked like one. Kept so a page's own `words` still type-check. */
  zoomTwo: string;
  zoomIn: string;
  fit: string;
  centre: string;
  pan: string;
  panLeft: string;
  panRight: string;
  panUp: string;
  panDown: string;
  zoomLevel: string;
  zoomReset: string;
  more: string;
  /** The label for the turn speeds. They show how long one turn of the view takes, so they are not mistaken for the speed of time. */
  speed: string;
  /** A turn's time on a button, `{n}` the number: "{n} s", "{n} min". */
  seconds: string;
  minutes: string;
  /** The same as read by a screen reader: "One turn in {t}", with `{t}` "{n} seconds" or "{n} minutes". */
  turnEvery: string;
  secondsLong: string;
  minutesLong: string;
  /** The same for exactly one: "{n} second", "{n} minute". */
  secondLong: string;
  minuteLong: string;
  /** The name of the pair of buttons that choose which way Auto-turn goes. */
  direction: string;
  turnLeft: string;
  turnRight: string;
  slow: string;
  medium: string;
  fast: string;
  /** Instructions for the gestures and keys. Read by a screen reader, not shown. */
  gestures: string;
}

export type Language = "en" | "ja" | "fr";

export const WORDS: Record<Language, ViewWords> = {
  en: {
    group: "View controls",
    angle: "Angle",
    tilt: "Tilt",
    roll: "Roll",
    tumble: "All",
    axis: "Auto-turn axis",
    autoTurn: "Auto-turn",
    front: "Front",
    zoom: "Zoom",
    zoomOut: "Zoom out",
    zoomTwo: "Zoom to 2 times",
    zoomIn: "Zoom in",
    fit: "Fit",
    centre: "Centre",
    pan: "Move the view",
    panLeft: "Move left",
    panRight: "Move right",
    panUp: "Move up",
    panDown: "Move down",
    zoomLevel: "Zoom level",
    zoomReset: "back to Fit",
    more: "More",
    speed: "One turn in",
    seconds: "{n} s",
    minutes: "{n} min",
    turnEvery: "The view turns once in {t}",
    secondsLong: "{n} seconds",
    minutesLong: "{n} minutes",
    secondLong: "{n} second",
    minuteLong: "{n} minute",
    direction: "Turn direction",
    turnLeft: "Left",
    turnRight: "Right",
    slow: "Slow",
    medium: "Medium",
    fast: "Fast",
    gestures: "Turn: drag, at any zoom. Tilt: drag up or down. Roll: Shift and a drag, or a two-finger twist. Move: the wheel, Shift and the wheel, Ctrl or Command and a drag, Space and a drag, the middle or right button, or two fingers. Zoom: Ctrl, Command or Alt with the wheel, or a pinch. Keys: the arrows turn, + and - zoom. Front and Fit: double-click when zoomed in, Home or 0.",
  },
  ja: {
    group: "表示の操作",
    angle: "角度",
    tilt: "傾き",
    roll: "ロール",
    tumble: "すべて",
    axis: "自動回転の軸",
    autoTurn: "自動回転",
    front: "正面",
    zoom: "ズーム",
    zoomOut: "縮小",
    zoomTwo: "2倍にする",
    zoomIn: "拡大",
    fit: "全体表示",
    centre: "中央",
    pan: "表示を動かす",
    panLeft: "左へ動かす",
    panRight: "右へ動かす",
    panUp: "上へ動かす",
    panDown: "下へ動かす",
    zoomLevel: "ズーム倍率",
    zoomReset: "全体表示に戻す",
    more: "詳細",
    speed: "1周",
    seconds: "{n}秒",
    minutes: "{n}分",
    turnEvery: "{t}で1周します",
    secondsLong: "{n}秒",
    minutesLong: "{n}分",
    secondLong: "{n}秒",
    minuteLong: "{n}分",
    direction: "回る向き",
    turnLeft: "左へ",
    turnRight: "右へ",
    slow: "遅い",
    medium: "標準",
    fast: "速い",
    gestures: "回転：どの拡大率でもドラッグ。傾き：上下のドラッグ。ロール：Shiftを押しながらのドラッグ、または2本指のひねり。移動：ホイール、Shiftとホイール、CtrlまたはCommandを押しながらのドラッグ、Spaceを押しながらのドラッグ、マウスの中ボタンか右ボタン、または2本指のドラッグ。ズーム：Ctrl、Command、またはAltを押しながらのホイール、あるいはピンチ。キー：矢印で回転、「+」と「-」で拡大と縮小。正面と全体表示：拡大中にダブルクリック、Homeまたは0。",
  },
  fr: {
    group: "Commandes de la vue",
    angle: "Angle",
    tilt: "Inclinaison",
    roll: "Roulis",
    tumble: "Tout",
    axis: "Axe de la rotation auto",
    autoTurn: "Rotation auto",
    front: "Face",
    zoom: "Zoom",
    zoomOut: "Réduire",
    zoomTwo: "Zoom 2 fois",
    zoomIn: "Agrandir",
    fit: "Ajuster",
    centre: "Centre",
    pan: "Déplacer la vue",
    panLeft: "Déplacer vers la gauche",
    panRight: "Déplacer vers la droite",
    panUp: "Déplacer vers le haut",
    panDown: "Déplacer vers le bas",
    zoomLevel: "Niveau de zoom",
    zoomReset: "retour à Ajuster",
    more: "Plus",
    speed: "Un tour en",
    seconds: "{n} s",
    minutes: "{n} min",
    turnEvery: "La vue fait un tour en {t}",
    secondsLong: "{n} secondes",
    minutesLong: "{n} minutes",
    secondLong: "{n} seconde",
    minuteLong: "{n} minute",
    direction: "Sens de rotation",
    turnLeft: "Gauche",
    turnRight: "Droite",
    slow: "Lente",
    medium: "Moyenne",
    fast: "Rapide",
    gestures: "Rotation\u00a0: glisser, quel que soit le zoom. Inclinaison\u00a0: glisser vers le haut ou le bas. Roulis\u00a0: Maj et glisser, ou torsion à deux doigts. Déplacement\u00a0: la molette, Maj et la molette, Ctrl ou Commande et glisser, Espace et glisser, le bouton central ou droit, ou deux doigts. Zoom\u00a0: Ctrl, Commande ou Alt avec la molette, ou un pincement. Touches\u00a0: les flèches font tourner, + et - zooment. Face et Ajuster\u00a0: double-clic lorsque la vue est agrandie, Home ou 0.",
  },
};

/** The language to use for a `lang` value such as "ja", "ja-JP" or "en-CA": Japanese for ja, French for fr, English for anything else. */
export const languageOf = (lang: string | null | undefined): Language => (/^fr\b/i.test(lang ?? "") ? "fr" : /^ja\b/i.test(lang ?? "") ? "ja" : "en");

/** The words for a language, with your overrides applied. */
export const wordsFor = (language: Language, overrides: Partial<ViewWords> = {}): ViewWords => ({ ...WORDS[language], ...overrides });
