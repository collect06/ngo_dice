"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type RoomResult = {
  room_id: string;
  room_code: string;
  role: "player" | "spectator";
  player_number: number | null;
};

export default function BattlePage() {
  const [roomCode, setRoomCode] = useState("");
  const [room, setRoom] = useState<RoomResult | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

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
          友達から教えてもらった6文字の合言葉を入力してください。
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

      {message && (
        <section className="panel" style={{ marginTop: 16 }}>
          <strong>処理結果</strong>
          <p className="helper-text" style={{ marginTop: 8 }}>
            {message}
          </p>
        </section>
      )}

      {room && (
        <section className="panel" style={{ marginTop: 16 }}>
          <p className="eyebrow">ROOM INFORMATION</p>
          <h2 style={{ fontSize: 22, marginTop: 8 }}>
            参加情報
          </h2>

          <div style={{ marginTop: 20, textAlign: "center" }}>
            <p className="helper-text">ルームの合言葉</p>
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
              <strong>参加区分：</strong>
              {room.role === "player" ? "プレイヤー" : "観戦者"}
            </p>

            {room.player_number !== null && (
              <p style={{ marginTop: 8 }}>
                <strong>プレイヤー番号：</strong>
                {room.player_number}
              </p>
            )}
          </div>

          <p className="helper-text" style={{ marginTop: 20 }}>
            この画面は現在、ルーム作成・参加の確認用です。
            対戦画面は次のステップで実装します。
          </p>
        </section>
      )}

      <footer className="footer">
        <span>MOJI DICE</span>
        <span>ONLINE BATTLE</span>
      </footer>
    </main>
  );
}
