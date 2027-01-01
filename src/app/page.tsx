
"use client";

import { useMemo, useState } from "react";
import { GAME_CONFIG } from "@/lib/gameConfig";
import {
  calculateScore,
  findMatchedYaku,
  rollDice,
} from "@/lib/gameLogic";

type TurnResult = {
  turn: number;
  dice: string[];
  yakuNames: string[];
  score: number;
};

// ========================================
// アイテム設定：価格はここで変更できます
// ========================================
const ITEM_PRICES = {
  swap: 5,
  change: 10,
};

// サイコロで使用する文字
const DICE_FACES = ["な", "が", "お", "て", "る", "き"];

type ItemMode = "swap" | "change" | null;

export default function Home() {
  const [turn, setTurn] = useState(1);
  const [dice, setDice] = useState<string[] | null>(null);
  const [kept, setKept] = useState<boolean[]>(
    Array(GAME_CONFIG.diceCount).fill(false),
  );
  const [rerollsUsed, setRerollsUsed] = useState(0);
  const [turnResults, setTurnResults] = useState<TurnResult[]>([]);
  const [isGameFinished, setIsGameFinished] = useState(false);

  // アニメーション
  const [isRolling, setIsRolling] = useState(false);
  const [rollingDice, setRollingDice] = useState<number[]>([]);

  // 所持ポイント
  const [balance, setBalance] = useState(0);

  // アイテム在庫
  const [swapItems, setSwapItems] = useState(0);
  const [changeItems, setChangeItems] = useState(0);

  // アイテム使用状態
  const [itemMode, setItemMode] = useState<ItemMode>(null);
  const [selectedDice, setSelectedDice] = useState<number[]>([]);

  const matchedYaku = useMemo(
    () => (dice ? findMatchedYaku(dice) : []),
    [dice],
  );

  const currentScore = calculateScore(matchedYaku);
  const totalScore = turnResults.reduce(
    (sum, result) => sum + result.score,
    0,
  );

  const isTurnStarted = dice !== null;

  const canReroll =
    isTurnStarted &&
    rerollsUsed < GAME_CONFIG.rerollLimit &&
    !isRolling;

  const remainingRerolls =
    GAME_CONFIG.rerollLimit - rerollsUsed;

  const progressPercent =
    (turnResults.length / GAME_CONFIG.turnCount) * 100;

  /** ゲーム全体を初期化 */
  function startNewGame() {
    setTurn(1);
    setDice(null);
    setKept(Array(GAME_CONFIG.diceCount).fill(false));
    setRerollsUsed(0);
    setTurnResults([]);
    setIsGameFinished(false);
    setIsRolling(false);
    setRollingDice([]);

    setBalance(0);
    setSwapItems(0);
    setChangeItems(0);
    setItemMode(null);
    setSelectedDice([]);
  }

  /** サイコロのアニメーション */
  function animateDice(indices: number[]) {
    setRollingDice(indices);
    setIsRolling(true);

    window.setTimeout(() => {
      setIsRolling(false);
      setRollingDice([]);
    }, 650);
  }

  /** ターン開始 */
  function startTurn() {
    const nextDice = rollDice(GAME_CONFIG.diceCount);

    setDice(nextDice);
    setKept(Array(GAME_CONFIG.diceCount).fill(false));
    setRerollsUsed(0);
    setItemMode(null);
    setSelectedDice([]);

    animateDice(nextDice.map((_, index) => index));
  }

  /** キープ状態を切り替える */
  function toggleKeep(index: number) {
    if (!dice || !canReroll || itemMode) return;

    setKept((current) =>
      current.map((value, i) =>
        i === index ? !value : value,
      ),
    );
  }

  /** 振り直し */
  function reroll() {
    if (!dice || !canReroll) return;

    const nextDice = dice.map((value, index) =>
      kept[index] ? value : rollDice(1)[0],
    );

    const indicesToRoll = dice
      .map((_, index) => index)
      .filter((index) => !kept[index]);

    setDice(nextDice);
    setRerollsUsed((count) => count + 1);

    animateDice(indicesToRoll);
  }

  /** アイテム購入 */
  function buyItem(type: "swap" | "change") {
    const price = ITEM_PRICES[type];

    // 所持ポイント不足なら購入不可
    if (balance < price) return;

    setBalance((current) => Math.max(0, current - price));

    if (type === "swap") {
      setSwapItems((current) => current + 1);
    } else {
      setChangeItems((current) => current + 1);
    }
  }

  /** アイテム使用モードを開始 */
  function startItemUse(type: "swap" | "change") {
    if (!dice || isRolling) return;

    if (type === "swap" && swapItems <= 0) return;
    if (type === "change" && changeItems <= 0) return;

    setItemMode(type);
    setSelectedDice([]);
  }

  /** アイテム使用をキャンセル */
  function cancelItemUse() {
    setItemMode(null);
    setSelectedDice([]);
  }

  /** ペア入れ替え */
  function executeSwapItem(first: number, second: number) {
    if (!dice || first === second) return;

    setDice((current) => {
      if (!current) return current;

      const next = [...current];

      [next[first], next[second]] = [
        next[second],
        next[first],
      ];

      return next;
    });

    // キープ状態もサイコロと一緒に移動
    setKept((current) => {
      const next = [...current];

      [next[first], next[second]] = [
        next[second],
        next[first],
      ];

      return next;
    });

    setSwapItems((current) => Math.max(0, current - 1));
    setItemMode(null);
    setSelectedDice([]);
  }

  /** 文字変更 */
  function executeChangeItem(index: number, character: string) {
    if (!dice) return;

    setDice((current) => {
      if (!current) return current;

      const next = [...current];
      next[index] = character;
      return next;
    });

    setChangeItems((current) => Math.max(0, current - 1));
    setItemMode(null);
    setSelectedDice([]);
  }

  /** アイテム使用中のサイコロ選択 */
  function handleItemDiceClick(index: number) {
    if (!itemMode || !dice || isRolling) return;

    if (itemMode === "swap") {
      if (selectedDice.length === 0) {
        setSelectedDice([index]);
        return;
      }

      const first = selectedDice[0];

      if (first === index) {
        setSelectedDice([]);
        return;
      }

      executeSwapItem(first, index);
      return;
    }

    if (itemMode === "change") {
      setSelectedDice([index]);
    }
  }

  /** ターン確定 */
  function finishTurn() {
    if (!dice || isRolling) return;

    const result: TurnResult = {
      turn,
      dice: [...dice],
      yakuNames: matchedYaku.map((yaku) => yaku.name),
      score: currentScore,
    };

    setTurnResults((current) => [...current, result]);

    // 獲得点数を所持ポイントに加算
    setBalance((current) => current + currentScore);

    setDice(null);
    setKept(Array(GAME_CONFIG.diceCount).fill(false));
    setRerollsUsed(0);
    setItemMode(null);
    setSelectedDice([]);

    if (turn >= GAME_CONFIG.turnCount) {
      setIsGameFinished(true);
    } else {
      setTurn((current) => current + 1);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <div className="brand-mark">M</div>
        <div>
          <p className="eyebrow">A LITTLE DICE GAME</p>
          <h1>文字サイコロ</h1>
        </div>
        <div className="mode-pill">SOLO</div>
      </header>

      {isGameFinished ? (
        <section className="panel result-panel">
          <p className="eyebrow">GAME COMPLETE</p>
          <h2>ゲーム終了！</h2>
          <p className="result-caption">今回の最終スコア</p>
          <p className="final-score">
            {totalScore}<span>点</span>
          </p>

          <p className="helper-text">
            残り所持ポイント：{balance} pt
          </p>

          <div className="result-list">
            {turnResults.map((result) => (
              <div className="result-row" key={result.turn}>
                <span className="result-turn">
                  TURN {String(result.turn).padStart(2, "0")}
                </span>
                <span className="result-dice">
                  {result.dice.join(" ")}
                </span>
                <strong>{result.score}点</strong>
              </div>
            ))}
          </div>

          <button
            className="primary-button full-button"
            onClick={startNewGame}
          >
            もう一度プレイ
          </button>
        </section>
      ) : (
        <>
          <section className="score-overview">
            <div>
              <p className="eyebrow">TOTAL SCORE</p>
              <p className="total-score">
                {totalScore}<span> pt</span>
              </p>
            </div>

            <div className="turn-counter">
              <span className="eyebrow">TURN</span>
              <strong>
                {String(turn).padStart(2, "0")}
                <i> / {GAME_CONFIG.turnCount}</i>
              </strong>
            </div>
          </section>

          <section className="panel" style={{ marginBottom: 16 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR POINTS</p>
                <h2>所持ポイント</h2>
              </div>
              <div className="current-points">
                <strong>{balance}</strong>
                <span> pt</span>
              </div>
            </div>

            <p className="helper-text">
              ターン確定時に獲得した点数が加算されます。
              ポイントを使ってアイテムを購入できます。
            </p>
          </section>

          <div className="progress-track" aria-label="ゲーム進行状況">
            <div
              className="progress-value"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* アイテムショップ */}
          <section className="panel" style={{ marginBottom: 16 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">ITEM SHOP</p>
                <h2>アイテムショップ</h2>
              </div>
            </div>

            <div style={{ display: "grid", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: 12,
                  border: "1px solid var(--border-color, #ddd)",
                  borderRadius: 12,
                }}
              >
                <div>
                  <strong>ペア入れ替え</strong>
                  <p className="helper-text">
                    2つのサイコロの出目を交換
                  </p>
                  <p className="helper-text">
                    所持数：{swapItems}個
                  </p>
                  <strong>{ITEM_PRICES.swap} pt</strong>
                </div>

                <button
                  className="secondary-button"
                  onClick={() => buyItem("swap")}
                  disabled={balance < ITEM_PRICES.swap}
                >
                  購入
                </button>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: 12,
                  border: "1px solid var(--border-color, #ddd)",
                  borderRadius: 12,
                }}
              >
                <div>
                  <strong>文字変更</strong>
                  <p className="helper-text">
                    1つのサイコロを好きな文字に変更
                  </p>
                  <p className="helper-text">
                    所持数：{changeItems}個
                  </p>
                  <strong>{ITEM_PRICES.change} pt</strong>
                </div>

                <button
                  className="secondary-button"
                  onClick={() => buyItem("change")}
                  disabled={balance < ITEM_PRICES.change}
                >
                  購入
                </button>
              </div>
            </div>
          </section>

          <section className="panel game-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR DICE</p>
                <h2>
                  {isTurnStarted
                    ? "出目を整えよう"
                    : "ターンを始めよう"}
                </h2>
              </div>

              {isTurnStarted && (
                <span className="reroll-counter">
                  振り直し {rerollsUsed}/{GAME_CONFIG.rerollLimit}
                </span>
              )}
            </div>

            {!isTurnStarted ? (
              <div className="start-area">
                <div className="dice-placeholder-row" aria-hidden="true">
                  {Array.from(
                    { length: GAME_CONFIG.diceCount },
                    (_, i) => (
                      <div className="die placeholder-die" key={i}>
                        ?
                      </div>
                    ),
                  )}
                </div>

                <p className="helper-text">
                  6個のサイコロを振って、役を作ろう。
                </p>

                <button
                  className="primary-button"
                  onClick={startTurn}
                >
                  <span className="button-icon">↻</span>
                  サイコロを振る
                </button>
              </div>
            ) : (
              <>
                <p className="helper-text keep-instruction">
                  {isRolling
                    ? "サイコロを振っています..."
                    : itemMode === "swap"
                    ? "入れ替えたいサイコロを2つ選択してください。"
                    : itemMode === "change"
                    ? "文字を変更したいサイコロを選択してください。"
                    : canReroll
                    ? "残したいサイコロをタップしてください。選択していないものが振り直されます。"
                    : "振り直し回数を使い切りました。役を確定してください。"}
                </p>

                <div className="dice-grid">
                  {dice.map((face, index) => {
                    const isSelected = selectedDice.includes(index);

                    return (
                      <button
                        key={index}
                        className={`die ${
                          kept[index] ? "die-kept" : ""
                        } ${
                          rollingDice.includes(index)
                            ? "die-rolling"
                            : ""
                        }`}
                        style={
                          isSelected
                            ? {
                                outline: "3px solid #c17b51",
                                outlineOffset: 3,
                              }
                            : undefined
                        }
                        onClick={() => {
                          if (itemMode) {
                            handleItemDiceClick(index);
                          } else {
                            toggleKeep(index);
                          }
                        }}
                        disabled={isRolling}
                      >
                        {face}
                      </button>
                    );
                  })}
                </div>

                {/* 文字変更先の選択 */}
                {itemMode === "change" &&
                  selectedDice.length === 1 && (
                    <div style={{ marginTop: 16 }}>
                      <p className="helper-text">
                        変更する文字を選んでください。
                      </p>

                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 8,
                        }}
                      >
                        {DICE_FACES.map((character) => (
                          <button
                            key={character}
                            className="secondary-button"
                            onClick={() =>
                              executeChangeItem(
                                selectedDice[0],
                                character,
                              )
                            }
                          >
                            {character}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                {itemMode && (
                  <button
                    className="text-button"
                    onClick={cancelItemUse}
                    style={{ marginTop: 12 }}
                  >
                    アイテム使用をキャンセル
                  </button>
                )}

                <div className="action-row">
                  <button
                    className="secondary-button"
                    onClick={reroll}
                    disabled={!canReroll || !!itemMode}
                  >
                    ↻ 振り直す
                    <span>あと{remainingRerolls}回</span>
                  </button>

                  <button
                    className="primary-button"
                    onClick={finishTurn}
                    disabled={isRolling || !!itemMode}
                  >
                    役を確定 →
                  </button>
                </div>
              </>
            )}
          </section>

          {/* アイテム使用 */}
          <section className="panel" style={{ marginTop: 16 }}>
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR ITEMS</p>
                <h2>所持アイテム</h2>
              </div>
            </div>

            <div style={{ display: "grid", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div>
                  <strong>ペア入れ替え</strong>
                  <p className="helper-text">
                    所持数：{swapItems}個
                  </p>
                </div>

                <button
                  className="secondary-button"
                  onClick={() => startItemUse("swap")}
                  disabled={
                    !dice || isRolling || swapItems <= 0
                  }
                >
                  使用
                </button>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div>
                  <strong>文字変更</strong>
                  <p className="helper-text">
                    所持数：{changeItems}個
                  </p>
                </div>

                <button
                  className="secondary-button"
                  onClick={() => startItemUse("change")}
                  disabled={
                    !dice || isRolling || changeItems <= 0
                  }
                >
                  使用
                </button>
              </div>
            </div>
          </section>

          {isTurnStarted && (
            <section className="panel yaku-panel">
              <div className="section-heading compact-heading">
                <div>
                  <p className="eyebrow">MATCHED YAKU</p>
                  <h2>成立した役</h2>
                </div>

                <div className="current-points">
                  <strong>{currentScore}</strong>
                  <span> pt</span>
                </div>
              </div>

              {matchedYaku.length > 0 ? (
                <div className="yaku-list">
                  {matchedYaku.map((yaku) => (
                    <div className="yaku-row" key={yaku.pattern}>
                      <span className="yaku-check">✓</span>
                      <span className="yaku-name">
                        {yaku.name}
                      </span>
                      <span className="yaku-points">
                        +{yaku.point} pt
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-yaku">
                  まだ役がありません。振り直してみましょう。
                </p>
              )}

              <p className="rule-note">
                ※文字の並び順が一致した役が成立します。
                役同士で文字が重なっても加点されます。
              </p>
            </section>
          )}

          <section className="panel history-panel">
            <div className="section-heading compact-heading">
              <div>
                <p className="eyebrow">TURN HISTORY</p>
                <h2>これまでの記録</h2>
              </div>

              <span className="history-count">
                {turnResults.length}/{GAME_CONFIG.turnCount}
              </span>
            </div>

            {turnResults.length === 0 ? (
              <p className="empty-history">
                ターンを確定すると、ここに記録されます。
              </p>
            ) : (
              <div className="history-list">
                {[...turnResults]
                  .reverse()
                  .map((result) => (
                    <div
                      className="history-row"
                      key={result.turn}
                    >
                      <span className="history-turn">
                        {String(result.turn).padStart(2, "0")}
                      </span>
                      <span className="history-dice">
                        {result.dice.join(" ")}
                      </span>
                      <strong>{result.score} pt</strong>
                    </div>
                  ))}
              </div>
            )}
          </section>

          <button
            className="text-button"
            onClick={startNewGame}
          >
            ゲームを最初からやり直す
          </button>
        </>
      )}

      <footer className="footer">
        <span>MOJI DICE</span>
        <span>ROLL · KEEP · SCORE</span>
      </footer>
    </main>
  );
}
