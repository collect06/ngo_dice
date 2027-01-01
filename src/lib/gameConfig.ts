/**
 * ゲームの調整用設定ファイル
 *
 * 役の追加・削除・得点変更は、基本的にこのファイルだけを編集すればOKです。
 *
 * pattern は「出目を左から連結した文字列」に含まれるかで判定します。
 * 文字の順番は完全一致です。例：「がお」は「がおなてるき」に含まれますが、
 * 「おがなてるき」には含まれません。
 */

export const DICE_FACES = ["な", "が", "お", "て", "る", "き"] as const;

export type Yaku = {
  /** 画面に表示する役名 */
  name: string;
  /** 判定に使う文字列。順番も含めて完全一致 */
  pattern: string;
  /** 成立したときの得点 */
  point: number;
};

export const YAKU_LIST: Yaku[] = [
  {
    name: "がお",
    pattern: "がお",
    point: 1,
  },
  {
    name: "おな",
    pattern: "おな",
    point: 1,
  },
  {
    name: "なお",
    pattern: "なお",
    point: 1,
  },
  {
    name: "がき",
    pattern: "がき",
    point: 1,
  },
  {
    name: "てる",
    pattern: "てる",
    point: 1,
  },
  {
    name: "ながお",
    pattern: "ながお",
    point: 2,
  },
  {
    name: "てるき",
    pattern: "てるき",
    point: 2,
  },
  {
    name: "おなる",
    pattern: "おなる",
    point: 2,
  },
  {
    name: "てるお",
    pattern: "てるお",
    point: 2,
  },
  {
    name: "ながき",
    pattern: "ながき",
    point: 2,
  },
  {
    name: "おきて",
    pattern: "おきて",
    point: 2,
  },
  {
    name: "おきな",
    pattern: "おきな",
    point: 2,
  },
  {
    name: "てなが",
    pattern: "てなが",
    point: 2,
  },
  {
    name: "なおる",
    pattern: "なおる",
    point: 2,
  },
  {
    name: "おなてる",
    pattern: "おなてる",
    point: 3,
  },
  {
    name: "ながてる",
    pattern: "ながてる",
    point: 3,
  },
  {
    name: "ながおてるき",
    pattern: "ながおてるき",
    point: 5,
  },
  {
    name: "てるおながき",
    pattern: "てるおながき",
    point: 5,
  },
  {
    name: "おてがるなき",
    pattern: "おてがるなき",
    point: 5,
  },
  {
    name: "てきがおるな",
    pattern: "てきがおるな",
    point: 5,
  },
  {
    name: "てきがおなる",
    pattern: "てきがおなる",
    point: 5,
  },
];

/** ゲーム進行に関する設定 */
export const GAME_CONFIG = {
  diceCount: 6,
  rerollLimit: 2,
  turnCount: 10,

  // 1ターンにキープできる最大個数
  maxKeepDice: 2,

  // 1ゲーム中に発生するイベント数
  eventCount: 3,

  // イベント対象文字の抽選ウェイト倍率
  eventMultiplier: 2,
} as const;
