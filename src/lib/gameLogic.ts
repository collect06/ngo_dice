import {
  DICE_FACES,
  YAKU_LIST,
  GAME_CONFIG,
  type Yaku,
} from "./gameConfig";

/**
 * イベント情報
 */
export type TurnEvent = {
  turn: number;
  face: string;
};

/**
 * サイコロを1個振る。
 *
 * boostedFace が指定されている場合、
 * その文字の抽選ウェイトを倍率分だけ上げる。
 *
 * 例：
 * 通常は6文字がそれぞれ1ウェイト。
 * 「な」2倍イベント中は「な」だけ2ウェイト。
 * 合計7ウェイトから抽選する。
 */
export function rollOneDie(
  boostedFace?: string,
): string {
  const multiplier = GAME_CONFIG.eventMultiplier;

  const weightedFaces = DICE_FACES.flatMap((face) =>
    Array.from(
      {
        length:
          face === boostedFace ? multiplier : 1,
      },
      () => face,
    ),
  );

  const index = Math.floor(
    Math.random() * weightedFaces.length,
  );

  return weightedFaces[index];
}

/**
 * 指定した個数のサイコロを振る。
 * イベント対象文字がある場合は、その効果を適用する。
 */
export function rollDice(
  count: number,
  boostedFace?: string,
): string[] {
  return Array.from(
    { length: count },
    () => rollOneDie(boostedFace),
  );
}

/**
 * ゲーム開始時にランダムイベントを決定する。
 *
 * ・イベント発生ターンは重複しない
 * ・対象文字は6種類からランダム
 * ・イベント数は設定値で変更可能
 */
export function createRandomEvents(): TurnEvent[] {
  const turns = Array.from(
    { length: GAME_CONFIG.turnCount },
    (_, index) => index + 1,
  );

  // ターンをシャッフル
  for (let i = turns.length - 1; i > 0; i--) {
    const randomIndex = Math.floor(
      Math.random() * (i + 1),
    );

    [turns[i], turns[randomIndex]] = [
      turns[randomIndex],
      turns[i],
    ];
  }

  // イベント発生ターンを選択
  const selectedTurns = turns
    .slice(
      0,
      Math.min(
        GAME_CONFIG.eventCount,
        GAME_CONFIG.turnCount,
      ),
    )
    .sort((a, b) => a - b);

  // 各ターンの対象文字を決定
  return selectedTurns.map((turn) => {
    const faceIndex = Math.floor(
      Math.random() * DICE_FACES.length,
    );

    return {
      turn,
      face: DICE_FACES[faceIndex],
    };
  });
}

/**
 * 出目に含まれる役をすべて探す。
 *
 * ・文字の並び順が完全一致した場合に成立。
 * ・役同士で文字が重複しても、それぞれ加点。
 * ・同じ役が複数回登場した場合も、登場回数分だけ加点。
 */
export function findMatchedYaku(
  dice: string[],
): Yaku[] {
  const result = dice.join("");
  const matched: Yaku[] = [];

  for (const yaku of YAKU_LIST) {
    let searchIndex = 0;

    while (true) {
      const foundIndex = result.indexOf(
        yaku.pattern,
        searchIndex,
      );

      if (foundIndex === -1) break;

      matched.push(yaku);
      searchIndex = foundIndex + 1;
    }
  }

  return matched;
}

/** 成立した役の得点を合計する。 */
export function calculateScore(
  matchedYaku: Yaku[],
): number {
  return matchedYaku.reduce(
    (total, yaku) => total + yaku.point,
    0,
  );
}