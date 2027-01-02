
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type RoomResult = {
  room_id: string;
  room_code: string;
  role: "player" | "spectator";
  player_number: number | null;
};

type RoomMember = {
  role: "player" | "spectator";
  player_number: number | null;
  score: number;
};

type BattleTurn = {
  number: number;
  player_number: number;
  dice: string[];
  kept: number[];
  rerolls_used: number;
};

type TurnEvent = {
  turn: number;
  face: string;
};

type BattleGameState = {
  version: number;
  players: {
    player_number: number;
    user_id: string;
    points: number;
    inventory: string[];
  }[];
  events: TurnEvent[];
  turn: BattleTurn;
  turn_results: unknown[];
};

type RoomState = {
  room_code: string;
  status: string;
  current_turn_number: number;
  members: RoomMember[];
  game_state: BattleGameState | null;
};

export default function BattlePage() {
  const [roomCode, setRoomCode] = useState("");
  const [room, setRoom] = useState<RoomResult | null>(null);
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [syncError, setSyncError] = useState("");
  const [selectedKept, setSelectedKept] = useState<number[]>([]);

  async function getSupabase() {
    const supabase = createClient();

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!session) {
      const { error } = await supabase.auth.signInAnonymously();
      if (error) throw error;
    }

    return supabase;
  }

  async function createRoom() {
    setLoading(true);
    setMessage("");
    setRoom(null);
    setRoomState(null);

    try {
      const supabase = await getSupabase();
      const { data, error } = await supabase.rpc("create_room");

      if (error) throw error;
      if (!data) throw new Error("ルーム情報を取得できませんでした。");

      setRoom(data as RoomResult);
      setMessage("ルームを作成しました！");
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error
          ? error.message
          : "ルームの作成に失敗しました。"
      );
    } finally {
      setLoading(false);
    }
  }

  async function joinRoom() {
    if (roomCode.trim().length !== 6) {
      setMessage("合言葉を6文字で入力してください。");
      return;
    }

    setLoading(true);
    setMessage("");
    setRoom(null);
    setRoomState(null);

    try {
      const supabase = await getSupabase();

      const { data, error } = await supabase.rpc("join_room", {
        p_room_code: roomCode.trim().toUpperCase(),
      });

      if (error) throw error;
      if (!data) throw new Error("参加情報を取得できませんでした。");

      setRoom(data as RoomResult);
      setMessage("ルームに参加しました！");
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error
          ? error.message
          : "ルームへの参加に失敗しました。"
      );
    } finally {
      setLoading(false);
    }
  }

  async function fetchLatestRoomState() {
    if (!room) return;

    const supabase = createClient();

    const { data, error } = await supabase.rpc("get_room_state", {
      p_room_code: room.room_code,
    });

    if (error) throw error;
    if (!data) throw new Error("ルーム情報を取得できませんでした。");

    setRoomState(data as RoomState);
  }

  // 対戦開始
  async function startBattle() {
    if (!room || room.role !== "player") return;

    setLoading(true);
    setMessage("");

    try {
      const supabase = await getSupabase();

      const { data, error } = await supabase.rpc("start_battle", {
        p_room_code: room.room_code,
      });

      if (error) throw error;
      if (!data) {
        throw new Error("対戦開始情報を取得できませんでした。");
      }

      setMessage(
        `対戦を開始しました！ PLAYER ${data.first_player} が先攻です。`
      );

      await fetchLatestRoomState();
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error
          ? error.message
          : "対戦の開始に失敗しました。"
      );
    } finally {
      setLoading(false);
    }
  }

  // サーバー側でサイコロを振る
  async function rollBattleDice() {
    if (!room || !canRoll) return;

    setLoading(true);
    setMessage("");

    try {
      const supabase = await getSupabase();

      const { error } = await supabase.rpc("roll_battle_dice", {
        p_room_code: room.room_code,
        p_kept_indices:
          dice.length === 0 ? [] : selectedKept,
      });

      if (error) throw error;

      await fetchLatestRoomState();

      setMessage(
        dice.length === 0
          ? "サイコロを振りました！"
          : "サイコロを振り直しました！"
      );
    } catch (error) {
      console.error(error);
      setMessage(
        error instanceof Error
          ? error.message
          : "サイコロを振れませんでした。"
      );
    } finally {
      setLoading(false);
    }
  }

  // キープするサイコロを選択
  function toggleKeep(index: number) {
    if (!canKeep || loading) return;

    setSelectedKept((current) => {
      if (current.includes(index)) {
        return current.filter((item) => item !== index);
      }

      if (current.length >= 2) {
        return current;
      }

      return [...current, index];
    });
  }

  // ルーム参加後、3秒ごとに最新状態を取得
  useEffect(() => {
    if (!room?.room_code) return;

    let active = true;
    const supabase = createClient();

    async function fetchRoomState() {
      const { data, error } = await supabase.rpc("get_room_state", {
        p_room_code: room!.room_code,
      });

      if (!active) return;

      if (error) {
        console.error(error);
        setSyncError("ルーム情報の取得に失敗しました。");
        return;
      }

      setRoomState(data as RoomState);
      setSyncError("");
    }

    void fetchRoomState();

    const timer = window.setInterval(() => {
      void fetchRoomState();
    }, 3000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [room?.room_code]);

  const playerCount =
    roomState?.members.filter(
      (member) => member.role === "player"
    ).length ?? 0;

  const gameState = roomState?.game_state;
  const turn = gameState?.turn;
  const dice = turn?.dice ?? [];
  const rerollsUsed = turn?.rerolls_used ?? 0;

  const isMyTurn =
    room?.role === "player" &&
    room.player_number === turn?.player_number &&
    roomState?.status === "playing";

  const canRoll =
    isMyTurn &&
    !loading &&
    (dice.length === 0 || rerollsUsed < 2);

  const canKeep =
    isMyTurn &&
    !loading &&
    dice.length === 6 &&
    rerollsUsed < 2;

  const currentEvent = gameState?.events.find(
    (event) => event.turn === turn?.number
  );

  // ターンや振り直し回数が変わったら、
  // サーバーに保存されているキープ状態を反映
  useEffect(() => {
    if (!turn) {
      setSelectedKept([]);
      return;
    }

    setSelectedKept(turn.kept ?? []);
  }, [
    turn?.number,
    turn?.player_number,
    turn?.rerolls_used,
    turn?.dice.length,
  ]);

  return (
    <main className="page-shell">
      <header className="topbar">
        <Link
          href="/"
          style={{
            textDecoration: "none",
            color: "inherit",
            fontSize: 24,
            fontWeight: 700,
            marginRight: 12,
          }}
        >
          ←
        </Link>

        <div className="brand-mark">M</div>
        <div>
          <p className="eyebrow">ONLINE BATTLE</p>
          <h1>対戦モード</h1>
        </div>
      </header>

      {!room && (
        <>
          <section className="panel" style={{ marginTop: 24 }}>
            <p className="eyebrow">CREATE ROOM</p>
            <h2 style={{ fontSize: 22, marginTop: 8 }}>
              ルームを作成する
            </h2>
            <p className="helper-text" style={{ marginTop: 8 }}>
              新しいルームを作り、友達に合言葉を共有しましょう。
            </p>

            <button
              className="primary-button full-button"
              onClick={createRoom}
              disabled={loading}
              style={{ marginTop: 20 }}
            >
              {loading ? "処理中..." : "ルームを作成する"}
            </button>
          </section>

          <section className="panel" style={{ marginTop: 16 }}>
            <p className="eyebrow">JOIN ROOM</p>
            <h2 style={{ fontSize: 22, marginTop: 8 }}>
              ルームに参加する
            </h2>
            <p className="helper-text" style={{ marginTop: 8 }}>
              6文字の合言葉を入力してください。
            </p>

            <input
              value={roomCode}
              onChange={(event) =>
                setRoomCode(
                  event.target.value
                    .toUpperCase()
                    .replace(/[^A-F0-9]/g, "")
                    .slice(0, 6)
                )
              }
              placeholder="例：A1B2C3"
              maxLength={6}
              autoCapitalize="characters"
              style={{
                width: "100%",
                padding: 14,
                marginTop: 16,
                border: "1px solid var(--border-color, #ddd)",
                borderRadius: 10,
                fontSize: 20,
                letterSpacing: 4,
                textAlign: "center",
                boxSizing: "border-box",
              }}
            />

            <button
              className="secondary-button full-button"
              onClick={joinRoom}
              disabled={loading || roomCode.length !== 6}
              style={{ marginTop: 12 }}
            >
              {loading ? "処理中..." : "参加する"}
            </button>
          </section>
        </>
      )}

      {message && (
        <section className="panel" style={{ marginTop: 16 }}>
          <strong>処理結果</strong>
          <p className="helper-text" style={{ marginTop: 8 }}>
            {message}
          </p>
        </section>
      )}

      {room && (
        <>
          <section className="panel" style={{ marginTop: 24 }}>
            <p className="eyebrow">ROOM INFORMATION</p>
            <h2 style={{ fontSize: 22, marginTop: 8 }}>
              ルーム情報
            </h2>

            <div style={{ marginTop: 20, textAlign: "center" }}>
              <p className="helper-text">合言葉</p>
              <p
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  letterSpacing: 6,
                  marginTop: 8,
                }}
              >
                {room.room_code}
              </p>
            </div>

            <div style={{ marginTop: 20 }}>
              <p>
                <strong>あなたの参加区分：</strong>
                {room.role === "player" ? "プレイヤー" : "観戦者"}
              </p>

              {room.player_number !== null && (
                <p style={{ marginTop: 8 }}>
                  <strong>プレイヤー番号：</strong>
                  {room.player_number}
                </p>
              )}
            </div>
          </section>

          <section className="panel" style={{ marginTop: 16 }}>
            <p className="eyebrow">ROOM MEMBERS</p>
            <h2 style={{ fontSize: 22, marginTop: 8 }}>
              参加者一覧
            </h2>

            {syncError && (
              <p className="helper-text" style={{ marginTop: 12 }}>
                {syncError}
              </p>
            )}

            {!roomState && !syncError && (
              <p className="helper-text" style={{ marginTop: 12 }}>
                参加者情報を読み込み中...
              </p>
            )}

            {roomState && (
              <>
                <div style={{ marginTop: 16 }}>
                  {[1, 2].map((number) => {
                    const member = roomState.members.find(
                      (item) =>
                        item.role === "player" &&
                        item.player_number === number
                    );

                    return (
                      <div
                        key={number}
                        style={{
                          padding: 14,
                          border: "1px solid var(--border-color, #ddd)",
                          borderRadius: 10,
                          marginTop: 8,
                        }}
                      >
                        <strong>PLAYER {number}</strong>
                        <p className="helper-text" style={{ marginTop: 6 }}>
                          {member ? "参加済み" : "参加者を待っています"}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div style={{ marginTop: 20 }}>
                  <strong>観戦者</strong>
                  <p className="helper-text" style={{ marginTop: 6 }}>
                    {roomState.members.filter(
                      (item) => item.role === "spectator"
                    ).length}
                    人
                  </p>
                </div>

                <div style={{ marginTop: 20 }}>
                  <strong>ゲーム状態</strong>
                  <p className="helper-text" style={{ marginTop: 6 }}>
                    {roomState.status === "waiting"
                      ? "対戦開始待ち"
                      : roomState.status === "playing"
                        ? "対戦中"
                        : "終了"}
                  </p>
                </div>

                {roomState.status === "waiting" &&
                  room.role === "player" && (
                    <div style={{ marginTop: 20 }}>
                      {playerCount === 2 ? (
                        <button
                          className="primary-button full-button"
                          onClick={startBattle}
                          disabled={loading}
                        >
                          {loading ? "開始処理中..." : "対戦を開始する"}
                        </button>
                      ) : (
                        <p className="helper-text">
                          プレイヤーが2人揃うと対戦を開始できます。
                        </p>
                      )}
                    </div>
                  )}
              </>
            )}
          </section>

          {roomState?.status === "playing" && gameState && turn && (
            <section className="panel" style={{ marginTop: 16 }}>
              <p className="eyebrow">BATTLE GAME</p>
              <h2 style={{ fontSize: 22, marginTop: 8 }}>
                対戦ゲーム
              </h2>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 20,
                  gap: 12,
                }}
              >
                <div>
                  <p className="helper-text">TURN</p>
                  <strong style={{ fontSize: 24 }}>
                    {turn.number} / 20
                  </strong>
                </div>

                <div style={{ textAlign: "right" }}>
                  <p className="helper-text">CURRENT PLAYER</p>
                  <strong style={{ fontSize: 24 }}>
                    PLAYER {turn.player_number}
                  </strong>
                </div>
              </div>

              {currentEvent && (
                <div
                  style={{
                    marginTop: 20,
                    padding: 14,
                    borderRadius: 10,
                    background: "var(--panel-subtle, #f4f4f4)",
                  }}
                >
                  <strong>ランダムイベント</strong>
                  <p style={{ marginTop: 6 }}>
                    「{currentEvent.face}」の出現率が2倍！
                  </p>
                </div>
              )}

              <div style={{ marginTop: 24 }}>
                <strong>サイコロ</strong>

                {dice.length === 0 ? (
                  <p className="helper-text" style={{ marginTop: 12 }}>
                    まだサイコロは振られていません。
                  </p>
                ) : (
                  <>
                    <p className="helper-text" style={{ marginTop: 8 }}>
                      {canKeep
                        ? "残したいサイコロをタップしてください（最大2個）。"
                        : "現在の出目です。"}
                    </p>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gap: 10,
                        marginTop: 16,
                      }}
                    >
                      {dice.map((face, index) => {
                        const kept = selectedKept.includes(index);

                        return (
                          <button
                            key={index}
                            onClick={() => toggleKeep(index)}
                            disabled={!canKeep}
                            style={{
                              minHeight: 76,
                              borderRadius: 12,
                              border: kept
                                ? "3px solid #31845b"
                                : "1px solid var(--border-color, #ddd)",
                              background: kept
                                ? "#e5f5eb"
                                : "var(--card-background, white)",
                              color: "inherit",
                              fontSize: 30,
                              fontWeight: 800,
                              cursor: canKeep ? "pointer" : "default",
                              position: "relative",
                            }}
                          >
                            {face}
                            {kept && (
                              <span
                                style={{
                                  display: "block",
                                  fontSize: 11,
                                  marginTop: 4,
                                  color: "#31845b",
                                }}
                              >
                                KEEP
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              <div style={{ marginTop: 24 }}>
                <p className="helper-text">
                  振り直し回数：{rerollsUsed} / 2
                </p>

                {isMyTurn ? (
                  <>
                    <button
                      className="primary-button full-button"
                      onClick={rollBattleDice}
                      disabled={!canRoll}
                      style={{ marginTop: 12 }}
                    >
                      {loading
                        ? "処理中..."
                        : dice.length === 0
                          ? "サイコロを振る"
                          : "振り直す"}
                    </button>

                    {dice.length === 6 && rerollsUsed >= 2 && (
                      <p className="helper-text" style={{ marginTop: 12 }}>
                        振り直し回数の上限に達しました。
                      </p>
                    )}
                  </>
                ) : (
                  <p className="helper-text" style={{ marginTop: 12 }}>
                    {room.role === "spectator"
                      ? "観戦中です。ゲーム操作はできません。"
                      : "相手のターンです。操作をお待ちください。"}
                  </p>
                )}
              </div>
            </section>
          )}
        </>
      )}

      <footer className="footer">
        <span>MOJI DICE</span>
        <span>ONLINE BATTLE</span>
      </footer>
    </main>
  );
}
