"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function SupabaseTestPage() {
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("未接続");
  const [loading, setLoading] = useState(false);

  async function connectSupabase() {
    setLoading(true);
    setMessage("接続中...");

    try {
      const supabase = createClient();

      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) throw sessionError;

      if (session?.user) {
        setUserId(session.user.id);
        setMessage("接続成功！既存の匿名ユーザーを確認しました。");
        return;
      }

      const { data, error } =
        await supabase.auth.signInAnonymously();

      if (error) throw error;

      if (!data.user) {
        throw new Error("ユーザー情報を取得できませんでした。");
      }

      setUserId(data.user.id);
      setMessage("接続成功！匿名ユーザーを作成しました。");
    } catch (error) {
      console.error(error);

      setMessage(
        error instanceof Error
          ? `接続失敗：${error.message}`
          : "接続に失敗しました。"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="panel" style={{ marginTop: 24 }}>
        <p className="eyebrow">
          SUPABASE CONNECTION TEST
        </p>

        <h1>接続テスト</h1>

        <p className="helper-text" style={{ marginTop: 12 }}>
          Supabaseへの接続と匿名ログインを確認します。
        </p>

        <button
          className="primary-button full-button"
          onClick={connectSupabase}
          disabled={loading}
          style={{ marginTop: 24 }}
        >
          {loading ? "接続中..." : "Supabaseに接続する"}
        </button>

        <div style={{ marginTop: 24 }}>
          <strong>接続状態</strong>
          <p className="helper-text">{message}</p>
        </div>

        {userId && (
          <div style={{ marginTop: 16 }}>
            <strong>ユーザーID</strong>
            <p
              style={{
                overflowWrap: "anywhere",
                fontSize: 13,
                marginTop: 8,
              }}
            >
              {userId}
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
