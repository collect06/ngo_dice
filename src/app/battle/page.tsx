import Link from "next/link";

export default function BattlePage() {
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
          aria-label="トップページへ戻る"
        >
          ←
        </Link>

        <div className="brand-mark">M</div>

        <div>
          <p className="eyebrow">ONLINE BATTLE</p>
          <h1>対戦モード</h1>
        </div>
      </header>

      <section
        className="panel"
        style={{
          textAlign: "center",
          padding: "36px 20px",
          marginTop: 24,
        }}
      >
        <p className="eyebrow">COMING SOON</p>

        <h2 style={{ fontSize: 24, margin: "16px 0" }}>
          ONLINE BATTLE
        </h2>

        <p className="helper-text">
          友達と合言葉でルームに参加して、
          <br />
          文字サイコロで対戦しよう。
        </p>

        <div
          style={{
            display: "grid",
            gap: 12,
            marginTop: 28,
          }}
        >
          <div
            style={{
              padding: 16,
              border: "1px solid var(--border-color, #ddd)",
              borderRadius: 12,
            }}
          >
            <strong>対戦プレイ</strong>
            <p className="helper-text">
              2人で交互にプレイ
            </p>
          </div>

          <div
            style={{
              padding: 16,
              border: "1px solid var(--border-color, #ddd)",
              borderRadius: 12,
            }}
          >
            <strong>観戦モード</strong>
            <p className="helper-text">
              他のプレイヤーの対戦をリアルタイムで観戦
            </p>
          </div>
        </div>

        <Link
          href="/"
          className="secondary-button"
          style={{
            display: "block",
            textDecoration: "none",
            marginTop: 28,
          }}
        >
          トップに戻る
        </Link>
      </section>

      <footer className="footer">
        <span>MOJI DICE</span>
        <span>ONLINE BATTLE</span>
      </footer>
    </main>
  );
}
