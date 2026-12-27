"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GAME_CONFIG } from "@/lib/gameConfig";
import { calculateScore, findMatchedYaku, rollDice } from "@/lib/gameLogic";

type TurnResult = {
  turn: number;
  dice: string[];
  yakuNames: string[];
  score: number;
};

export default function Home() {
  const [turn, setTurn] = useState(1);
  const [dice, setDice] = useState<string[] | null>(null);
  const [kept, setKept] = useState<boolean[]>(
    Array(GAME_CONFIG.diceCount).fill(false),
  );
  const [rerollsUsed, setRerollsUsed] = useState(0);
  const [turnResults, setTurnResults] = useState<TurnResult[]>([]);
  const [isGameFinished, setIsGameFinished] = useState(false);
  // サイコロのアニメーション制御
  const [isRolling, setIsRolling] = useState(false);
  const [rollingDice, setRollingDice] = useState<number[]>([]);

  const matchedYaku = useMemo(
    () => (dice ? findMatchedYaku(dice) : []),
    [dice],
  );
  const currentScore = calculateScore(matchedYaku);
  const totalScore = turnResults.reduce((sum, result) => sum + result.score, 0);
  const isTurnStarted = dice !== null;
  const canReroll =
    isTurnStarted &&
    rerollsUsed < GAME_CONFIG.rerollLimit &&
    !isRolling;
  const remainingRerolls = GAME_CONFIG.rerollLimit - rerollsUsed;
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didDrag = useRef(false);

  useEffect(() => {
    if (draggingIndex === null) return;

    const currentDraggingIndex = draggingIndex;

    function handlePointerUp(event: PointerEvent) {
      const target = document.elementFromPoint(
        event.clientX,
        event.clientY,
      );

      const dieElement = target?.closest<HTMLElement>("[data-die-index]");
      const targetIndex = Number(dieElement?.dataset.dieIndex);

      if (dieElement && Number.isInteger(targetIndex)) {
        swapDice(currentDraggingIndex, targetIndex);
        didDrag.current = true;
      }

      setDraggingIndex(null);
    }


    function handlePointerCancel() {
      setDraggingIndex(null);
    }

    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerCancel);

    return () => {
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerCancel);
    };
  }, [draggingIndex, swapDice]);

  /** ゲーム全体を初期状態に戻す */
  function startNewGame() {
    setTurn(1);
    setDice(null);
    setKept(Array(GAME_CONFIG.diceCount).fill(false));
    setRerollsUsed(0);
    setTurnResults([]);
    setIsGameFinished(false);
    setIsRolling(false);
    setRollingDice([]);
  }

  /** ターン開始時に6個すべてを振る */
  function startTurn() {
    const nextDice = rollDice(GAME_CONFIG.diceCount);

    setDice(nextDice);
    setKept(Array(GAME_CONFIG.diceCount).fill(false));
    setRerollsUsed(0);

    // 6個すべてをアニメーション対象にする
    setRollingDice(nextDice.map((_, index) => index));
    setIsRolling(true);

    // アニメーション終了
    window.setTimeout(() => {
      setIsRolling(false);
      setRollingDice([]);
    }, 650);
  }

  /** サイコロをタップして、残す／振り直す対象を切り替える */
  function toggleKeep(index: number) {
    if (!dice || !canReroll) return;

    setKept((current) =>
      current.map((value, i) => (i === index ? !value : value)),
    );
  }

  /** 選択したサイコロを残し、それ以外を振り直す */
  function reroll() {
    if (!dice || !canReroll) return;

    const nextDice = dice.map((value, index) =>
      kept[index] ? value : rollDice(1)[0],
    );

    // 振り直すサイコロだけをアニメーション対象にする
    const indicesToRoll = dice
      .map((_, index) => index)
      .filter((index) => !kept[index]);

    setDice(nextDice);
    setRollingDice(indicesToRoll);
    setIsRolling(true);
    setRerollsUsed((count) => count + 1);

    // アニメーション終了
    window.setTimeout(() => {
      setIsRolling(false);
      setRollingDice([]);
    }, 650);

    // 重要：
    // setKeptを呼ばないことで、キープ状態を維持する
  }

  /** 現在の出目と役を確定し、ターン得点を記録する */
  function finishTurn() {
    if (!dice) return;

    const result: TurnResult = {
      turn,
      dice: [...dice],
      yakuNames: matchedYaku.map((yaku) => yaku.name),
      score: currentScore,
    };

    setTurnResults((current) => [...current, result]);
    setDice(null);
    setKept(Array(GAME_CONFIG.diceCount).fill(false));
    setRerollsUsed(0);

    if (turn >= GAME_CONFIG.turnCount) {
      setIsGameFinished(true);
    } else {
      setTurn((current) => current + 1);
    }
  }

  function swapDice(fromIndex: number, toIndex: number) {
    const swapDice = useCallback((fromIndex: number, toIndex: number) => {
    if (!dice || fromIndex === toIndex) return;

    // 出目を入れ替える
    setDice((current) => {
      if (!current) return current;

      const next = [...current];
      [next[fromIndex], next[toIndex]] = [
        next[toIndex],
        next[fromIndex],
      ];
      return next;
    });

    // 残す選択状態も一緒に入れ替える
    setKept((current) => {
      const next = [...current];
      [next[fromIndex], next[toIndex]] = [
        next[toIndex],
        next[fromIndex],
      ];
      return next;
    });
  }, [dice]);
  }

  function handleDiePointerDown(index: number) {
    if (!dice || isRolling) return;

    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }

    longPressTimer.current = setTimeout(() => {
      setDraggingIndex(index);
    }, 350);
  }

  function handleDiePointerCancel() {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }

  const progressPercent = (turnResults.length / GAME_CONFIG.turnCount) * 100;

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
          <p className="final-score">{totalScore}<span>点</span></p>
          <div className="result-list">
            {turnResults.map((result) => (
              <div className="result-row" key={result.turn}>
                <span className="result-turn">TURN {String(result.turn).padStart(2, "0")}</span>
                <span className="result-dice">{result.dice.join(" ")}</span>
                <strong>{result.score}点</strong>
              </div>
            ))}
          </div>
          <button className="primary-button full-button" onClick={startNewGame}>
            もう一度プレイ
          </button>
        </section>
      ) : (
        <>
          <section className="score-overview">
            <div>
              <p className="eyebrow">TOTAL SCORE</p>
              <p className="total-score">{totalScore}<span> pt</span></p>
            </div>
            <div className="turn-counter">
              <span className="eyebrow">TURN</span>
              <strong>{String(turn).padStart(2, "0")} <i>/ {GAME_CONFIG.turnCount}</i></strong>
            </div>
          </section>

          <div className="progress-track" aria-label="ゲーム進行状況">
            <div className="progress-value" style={{ width: `${progressPercent}%` }} />
          </div>

          <section className="panel game-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">YOUR DICE</p>
                <h2>{isTurnStarted ? "出目を整えよう" : "ターンを始めよう"}</h2>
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
                  {Array.from({ length: GAME_CONFIG.diceCount }, (_, i) => (
                    <div className="die placeholder-die" key={i}>?</div>
                  ))}
                </div>
                <p className="helper-text">6個のサイコロを振って、役を作ろう。</p>
                <button className="primary-button" onClick={startTurn}>
                  <span className="button-icon">↻</span> サイコロを振る
                </button>
              </div>
            ) : (
              <>
                <p className="helper-text keep-instruction">
                  {isRolling
                  ? "サイコロを振っています..."
                  : canReroll
                  ? "残したいサイコロをタップしてください。選択していないものが振り直されます。"
                  : "振り直し回数を使い切りました。役を確定してください。"}
                </p>
                <div className="dice-grid">
                  {dice.map((face, index) => (
                  <button
                    key={index}
                    data-die-index={index}
                    className={`die ${kept[index] ? "die-kept" : ""} ${
                      rollingDice.includes(index) ? "die-rolling" : ""
                    } ${draggingIndex === index ? "die-dragging" : ""}`}
                    onClick={() => {
                      if (didDrag.current) {
                        didDrag.current = false;
                        return;
                      }
                      toggleKeep(index);
                    }}
                    onPointerDown={() => handleDiePointerDown(index)}
                    onPointerUp={handleDiePointerCancel}
                    onPointerCancel={handleDiePointerCancel}
                    onContextMenu={(event) => event.preventDefault()}
                    disabled={!dice || isRolling}
                  >
                {face}
              </button>
            ))}
          </div>

                <div className="action-row">
                  <button
                    className="secondary-button"
                    onClick={reroll}
                    disabled={!canReroll}
                  >
                    ↻ 振り直す <span>あと{remainingRerolls}回</span>
                  </button>
                  <button
                    className="primary-button"
                    onClick={finishTurn}
                    disabled={isRolling}
                    >
                    役を確定 →
                  </button>
                </div>
              </>
            )}
          </section>

          {isTurnStarted && (
            <section className="panel yaku-panel">
              <div className="section-heading compact-heading">
                <div>
                  <p className="eyebrow">MATCHED YAKU</p>
                  <h2>成立した役</h2>
                </div>
                <div className="current-points">
                  <strong>{currentScore}</strong><span> pt</span>
                </div>
              </div>
              {matchedYaku.length > 0 ? (
                <div className="yaku-list">
                  {matchedYaku.map((yaku) => (
                    <div className="yaku-row" key={yaku.pattern}>
                      <span className="yaku-check">✓</span>
                      <span className="yaku-name">{yaku.name}</span>
                      <span className="yaku-points">+{yaku.point} pt</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="empty-yaku">まだ役がありません。振り直してみましょう。</p>
              )}
              <p className="rule-note">
                ※文字の並び順が一致した役が成立します。役同士で文字が重なっても加点されます。
              </p>
            </section>
          )}

          <section className="panel history-panel">
            <div className="section-heading compact-heading">
              <div>
                <p className="eyebrow">TURN HISTORY</p>
                <h2>これまでの記録</h2>
              </div>
              <span className="history-count">{turnResults.length}/{GAME_CONFIG.turnCount}</span>
            </div>
            {turnResults.length === 0 ? (
              <p className="empty-history">ターンを確定すると、ここに記録されます。</p>
            ) : (
              <div className="history-list">
                {[...turnResults].reverse().map((result) => (
                  <div className="history-row" key={result.turn}>
                    <span className="history-turn">{String(result.turn).padStart(2, "0")}</span>
                    <span className="history-dice">{result.dice.join(" ")}</span>
                    <strong>{result.score} pt</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
          <button className="text-button" onClick={startNewGame}>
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
