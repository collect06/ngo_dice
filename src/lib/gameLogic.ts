import { DICE_FACES, YAKU_LIST, type Yaku } from "./gameConfig";

/** サイコロを1個振る。6面は均等な確率で出る。 */
export function rollOneDie(): string {
  const index = Math.floor(Math.random() * DICE_FACES.length);
  return DICE_FACES[index];
}

/** 指定した個数のサイコロを振る。 */
export function rollDice(count: number): string[] {
  return Array.from({ length: count }, () => rollOneDie());
}

/**
 * 出目に含まれる役をすべて探す。
 *
 * 重要：
 * - 出目を左から連結した文字列に対して includes で判定する。
 * - 役の文字列は順番も含めて完全一致する必要がある。
 * - 役同士で文字（サイコロ）が重複していても、それぞれ成立・加点する。
 * - 同じ役が1つの出目に複数回含まれていても、役ごとに1回だけ加点する。
 */
export function findMatchedYaku(dice: string[]): Yaku[] {
  const result = dice.join("");

  return YAKU_LIST.filter((yaku) => result.includes(yaku.pattern));
}

/** 成立した役の得点を合計する。 */
export function calculateScore(matchedYaku: Yaku[]): number {
  return matchedYaku.reduce((total, yaku) => total + yaku.point, 0);
}
