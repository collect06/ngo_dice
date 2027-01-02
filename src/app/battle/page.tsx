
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

type RoomState = {
  room_code: string;
  status: string;
  current_turn_number: number;
  members: RoomMember[];
};

export default function BattlePage() {
  const [roomCode, setRoomCode] = useState("");
  const [room, setRoom] = useState<RoomResult | null>(null);
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [syncError, setSyncError] = useState("");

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

      // 最新状態をすぐに取得
      const { data: stateData, error: stateError } =
        await supabase.rpc("get_room_state", {
          p_room_code: room.room_code,
        });

      if (stateError) throw stateError;

      setRoomState(stateData as RoomState);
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

  // ルーム参加後、3秒ごとに最新状態を取得する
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
              待機ルーム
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
                          {member
                            ? "参加済み"
                            : "参加者を待っています"}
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

                {roomState.status === "playing" && (
                  <p
                    style={{
                      marginTop: 20,
                      fontWeight: 700,
                    }}
                  >
                    対戦中です。現在のターン：{roomState.current_turn_number}
                  </p>
                )}

                <p className="helper-text" style={{ marginTop: 20 }}>
                  参加者情報は約3秒ごとに自動更新されます。
                </p>
              </>
            )}
          </section>
        </>
      )}

      <footer className="footer">
        <span>MOJI DICE</span>
        <span>ONLINE BATTLE</span>
      </footer>
    </main>
  );
}
