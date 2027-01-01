import Link from "next/link";

export default function Home() {
  return (
    <main className="page-shell">
      <header className="topbar">
        <div className="brand-mark">M</div>
        <div>
          <p className="eyebrow">A LITTLE DICE GAME</p>
          <h1>MOJI DICE</h1>
        </div>
      </header>

      <section
        className="panel"
        style={{
          textAlign: "center",
          padding: "36px 20px",
          marginTop: 24,
          marginBottom: 20,
        }}
      >
        <p className="eyebrow">WELCOME TO MOJI DICE</p>

        <h2
          style={{
            fontSize: 28,
            marginTop: 12,
            marginBottom: 12,
          }}
        >
          文字を揃えて、<br />
          ポイントを獲得しよう。
        </h2>

        <p className="helper-text">
          サイコロを振って役を作る、文字サイコロゲーム。
        </p>
      </section>

      <div style={{ display: "grid", gap: 16 }}>
        {/* ソロプレイ */}
        <Link
          href="/solo"
          className="panel"
          style={{
            display: "block",
            textDecoration: "none",
            color: "inherit",
            padding: 24,
          }}
        >
          <p className="eyebrow">SOLO PLAY</p>

          <h2 style={{ fontSize: 24, margin: "10px 0" }}>
            ソロプレイ
          </h2>

          <p className="helper-text">
            自分のペースで10ターンのゲームに挑戦しよう。
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 20,
            }}
          >
            <span className="primary-button">
              プレイする →
            </span>
          </div>
        </Link>

        {/* 対戦モード */}
        <Link
          href="/battle"
          className="panel"
          style={{
            display: "block",
            textDecoration: "none",
            color: "inherit",
            padding: 24,
          }}
        >
          <p className="eyebrow">ONLINE BATTLE</p>

          <h2 style={{ fontSize: 24, margin: "10px 0" }}>
            対戦モード
          </h2>

          <p className="helper-text">
            合言葉を使って友達と対戦しよう。
            観戦モードにも対応予定。
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: 20,
            }}
          >
            <span className="secondary-button">
              対戦する →
            </span>
          </div>
        </Link>
      </div>

      <footer className="footer">
        <span>MOJI DICE</span>
        <span>ROLL · KEEP · SCORE</span>
      </footer>
    </main>
  );
}
