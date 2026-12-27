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
    name: "ながお",
    pattern: "ながお",
    point: 2,
  },
  {
    name: "おなてる",
    pattern: "おなてる",
    point: 3,
  },
  {
    name: "ながおてるき",
    pattern: "ながおてるき",
    point: 10,
  },
];

/** ゲーム進行に関する設定 */
export const GAME_CONFIG = {
  diceCount: 6, // サイコロの個数
  rerollLimit: 2, // 1ターンあたりの最大振り直し回数
  turnCount: 10, // 1ゲームのターン数
} as const;
