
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
 * - 文字の並び順が完全一致した場合に成立。
 * - 役同士で文字が重複しても、それぞれ加点。
 * - 同じ役が複数回登場した場合も、登場回数分だけ加点。
 */
export function findMatchedYaku(dice: string[]): Yaku[] {
  const result = dice.join("");
  const matched: Yaku[] = [];

  for (const yaku of YAKU_LIST) {
    let count = 0;
    let searchIndex = 0;

    while (true) {
      const foundIndex = result.indexOf(
        yaku.pattern,
        searchIndex,
      );

      if (foundIndex === -1) break;

      count++;

      // 1文字ずつ検索位置を進めることで、
      // 文字が重なる役も検出する
      searchIndex = foundIndex + 1;
    }

    // 登場回数分だけ役を追加
    for (let i = 0; i < count; i++) {
      matched.push(yaku);
    }
  }

  return matched;
}

/** 成立した役の得点を合計する。 */
export function calculateScore(matchedYaku: Yaku[]): number {
  return matchedYaku.reduce(
    (total, yaku) => total + yaku.point,
    0,
  );
}
