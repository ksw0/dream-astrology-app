import { useState } from "react";

const ZODIAC_SIGNS = [
  { name: "牡羊座", symbol: "♈", dates: "3/21〜4/19" },
  { name: "牡牛座", symbol: "♉", dates: "4/20〜5/20" },
  { name: "双子座", symbol: "♊", dates: "5/21〜6/21" },
  { name: "蟹座",   symbol: "♋", dates: "6/22〜7/22" },
  { name: "獅子座", symbol: "♌", dates: "7/23〜8/22" },
  { name: "乙女座", symbol: "♍", dates: "8/23〜9/22" },
  { name: "天秤座", symbol: "♎", dates: "9/23〜10/23" },
  { name: "蠍座",   symbol: "♏", dates: "10/24〜11/22" },
  { name: "射手座", symbol: "♐", dates: "11/23〜12/21" },
  { name: "山羊座", symbol: "♑", dates: "12/22〜1/19" },
  { name: "水瓶座", symbol: "♒", dates: "1/20〜2/18" },
  { name: "魚座",   symbol: "♓", dates: "2/19〜3/20" },
];

const today = new Date();
const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;

export default function App() {
  const [step, setStep] = useState("input"); // input | loading | result
  const [dreamText, setDreamText] = useState("");
  const [zodiac, setZodiac] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [stars, _] = useState(() =>
    Array.from({ length: 60 }, (_, i) => ({
      id: i,
      top: Math.random() * 100,
      left: Math.random() * 100,
      size: Math.random() * 2.5 + 0.5,
      opacity: Math.random() * 0.7 + 0.3,
      delay: Math.random() * 4,
    }))
  );

  async function runDivination() {
    if (!dreamText.trim() || !zodiac) return;
    setStep("loading");
    setError(null);
    try {
      const prompt = `あなたは夢占いと占星術の両方に精通した神秘の占い師です。
今日は${dateStr}です。

ユーザーの星座: ${zodiac.name}（${zodiac.symbol}）
ユーザーが見た夢: 「${dreamText}」

以下のJSON形式のみで回答してください（余分な文字・マークダウン不要）:
{
  "dreamTitle": "夢のタイトル（10文字以内）",
  "dreamMeaning": "夢占いの解釈（100文字程度）",
  "astrologyToday": "今日の${zodiac.name}の星の動き（60文字程度）",
  "combinedMessage": "夢と星座を組み合わせた今日のメッセージ（120文字程度）",
  "luckyColor": "ラッキーカラー（色名のみ）",
  "luckyWord": "ラッキーワード（5文字以内）",
  "overallScore": 1〜5の整数,
  "emoji": "この診断を表す絵文字1つ"
}`;

      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content.map((b) => b.text || "").join("");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
      setStep("result");
    } catch (e) {
      setError("診断に失敗しました。もう一度お試しください。");
      setStep("input");
    }
  }

  function reset() {
    setStep("input");
    setDreamText("");
    setZodiac(null);
    setResult(null);
  }

  return (
    <div style={styles.bg}>
      {/* Stars */}
      {stars.map((s) => (
        <div
          key={s.id}
          style={{
            position: "fixed",
            top: `${s.top}%`,
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            borderRadius: "50%",
            background: "white",
            opacity: s.opacity,
            animation: `twinkle ${2 + s.delay}s ease-in-out infinite alternate`,
            pointerEvents: "none",
          }}
        />
      ))}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@300;400;600&family=Cinzel:wght@400;600&display=swap');
        @keyframes twinkle { from { opacity: 0.2; } to { opacity: 1; } }
        @keyframes fadeIn { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes pulse { 0%,100% { opacity:0.6; } 50% { opacity:1; } }
        @keyframes orbit { from { transform: rotate(0deg) translateX(40px) rotate(0deg); } to { transform: rotate(360deg) translateX(40px) rotate(-360deg); } }
        * { box-sizing: border-box; }
        textarea:focus, select:focus { outline: none; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(180,140,255,0.4); border-radius: 2px; }
      `}</style>

      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.moonOrbit}>
            <span style={styles.moonEmoji}>🌙</span>
          </div>
          <h1 style={styles.title}>夢と星の診断</h1>
          <p style={styles.subtitle}>{dateStr} の占い</p>
        </div>

        {step === "input" && (
          <div style={styles.card}>
            {/* Dream Input */}
            <div style={styles.section}>
              <label style={styles.label}>✨ 今夜見た夢を教えて</label>
              <textarea
                value={dreamText}
                onChange={(e) => setDreamText(e.target.value)}
                placeholder="例：空を飛んでいた、知らない人と話していた..."
                style={styles.textarea}
                rows={4}
              />
            </div>

            {/* Zodiac Picker */}
            <div style={styles.section}>
              <label style={styles.label}>⭐ あなたの星座は？</label>
              <div style={styles.zodiacGrid}>
                {ZODIAC_SIGNS.map((z) => (
                  <button
                    key={z.name}
                    onClick={() => setZodiac(z)}
                    style={{
                      ...styles.zodiacBtn,
                      ...(zodiac?.name === z.name ? styles.zodiacBtnActive : {}),
                    }}
                  >
                    <span style={{ fontSize: 20 }}>{z.symbol}</span>
                    <span style={{ fontSize: 11, marginTop: 2 }}>{z.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {error && <p style={styles.error}>{error}</p>}

            <button
              onClick={runDivination}
              disabled={!dreamText.trim() || !zodiac}
              style={{
                ...styles.submitBtn,
                opacity: !dreamText.trim() || !zodiac ? 0.4 : 1,
                cursor: !dreamText.trim() || !zodiac ? "not-allowed" : "pointer",
              }}
            >
              🔮 診断する
            </button>
          </div>
        )}

        {step === "loading" && (
          <div style={styles.card}>
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: 60, animation: "pulse 1.5s ease-in-out infinite" }}>🔮</div>
              <p style={{ ...styles.label, marginTop: 24 }}>星と夢を読み解いています...</p>
              <p style={{ color: "rgba(200,180,255,0.6)", fontSize: 13, marginTop: 8 }}>
                宇宙の声に耳を澄ませて
              </p>
            </div>
          </div>
        )}

        {step === "result" && result && (
          <div style={{ animation: "fadeIn 0.6s ease forwards" }}>
            {/* Title Card */}
            <div style={{ ...styles.card, textAlign: "center", padding: "32px 24px" }}>
              <div style={{ fontSize: 52 }}>{result.emoji}</div>
              <h2 style={{ ...styles.resultTitle, marginTop: 12 }}>「{result.dreamTitle}」</h2>
              <div style={styles.scoreRow}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} style={{ fontSize: 22, opacity: i < result.overallScore ? 1 : 0.2 }}>⭐</span>
                ))}
              </div>
              <p style={styles.scoreLabel}>今日の運気スコア {result.overallScore}/5</p>
            </div>

            {/* Dream Meaning */}
            <div style={styles.card}>
              <div style={styles.cardLabel}>🌙 夢占い</div>
              <p style={styles.cardBody}>{result.dreamMeaning}</p>
            </div>

            {/* Astrology */}
            <div style={styles.card}>
              <div style={styles.cardLabel}>{zodiac?.symbol} {zodiac?.name}の今日の星模様</div>
              <p style={styles.cardBody}>{result.astrologyToday}</p>
            </div>

            {/* Combined */}
            <div style={{ ...styles.card, background: "linear-gradient(135deg, rgba(120,60,200,0.3), rgba(60,30,120,0.4))", borderColor: "rgba(200,160,255,0.4)" }}>
              <div style={styles.cardLabel}>✨ 今日のメッセージ</div>
              <p style={{ ...styles.cardBody, fontSize: 15, lineHeight: 1.9 }}>{result.combinedMessage}</p>
            </div>

            {/* Lucky */}
            <div style={{ ...styles.card, display: "flex", gap: 16 }}>
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={styles.luckyLabel}>🎨 ラッキーカラー</div>
                <div style={styles.luckyValue}>{result.luckyColor}</div>
              </div>
              <div style={{ width: 1, background: "rgba(180,140,255,0.2)" }} />
              <div style={{ flex: 1, textAlign: "center" }}>
                <div style={styles.luckyLabel}>🍀 ラッキーワード</div>
                <div style={styles.luckyValue}>{result.luckyWord}</div>
              </div>
            </div>

            <button onClick={reset} style={styles.resetBtn}>
              🌙 もう一度占う
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  bg: {
    minHeight: "100vh",
    background: "linear-gradient(160deg, #0a0518 0%, #110a2e 40%, #0d1a3a 100%)",
    fontFamily: "'Noto Serif JP', serif",
    color: "#e8d5ff",
    padding: "24px 16px 48px",
    position: "relative",
    overflowX: "hidden",
  },
  container: {
    maxWidth: 480,
    margin: "0 auto",
    position: "relative",
    zIndex: 1,
  },
  header: {
    textAlign: "center",
    marginBottom: 32,
  },
  moonOrbit: {
    display: "inline-block",
    position: "relative",
    width: 64,
    height: 64,
    marginBottom: 8,
  },
  moonEmoji: {
    fontSize: 48,
    display: "block",
    animation: "pulse 3s ease-in-out infinite",
  },
  title: {
    fontFamily: "'Cinzel', serif",
    fontSize: 26,
    fontWeight: 600,
    letterSpacing: "0.12em",
    margin: "0 0 6px",
    background: "linear-gradient(135deg, #e8d5ff, #b48eff, #7c5cbf)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
  },
  subtitle: {
    fontSize: 13,
    color: "rgba(200,180,255,0.6)",
    margin: 0,
    letterSpacing: "0.08em",
  },
  card: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(180,140,255,0.2)",
    borderRadius: 16,
    padding: "20px 20px",
    marginBottom: 16,
    backdropFilter: "blur(8px)",
  },
  section: {
    marginBottom: 24,
  },
  label: {
    display: "block",
    fontSize: 14,
    color: "#c8a8ff",
    marginBottom: 10,
    letterSpacing: "0.06em",
  },
  textarea: {
    width: "100%",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(180,140,255,0.25)",
    borderRadius: 10,
    color: "#e8d5ff",
    fontSize: 14,
    padding: "12px 14px",
    resize: "vertical",
    fontFamily: "'Noto Serif JP', serif",
    lineHeight: 1.7,
  },
  zodiacGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: 8,
  },
  zodiacBtn: {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(180,140,255,0.2)",
    borderRadius: 10,
    color: "#c8a8ff",
    padding: "8px 4px",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    transition: "all 0.2s",
    fontFamily: "'Noto Serif JP', serif",
  },
  zodiacBtnActive: {
    background: "rgba(140,80,255,0.25)",
    border: "1px solid rgba(180,140,255,0.7)",
    color: "#e8d5ff",
  },
  submitBtn: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(135deg, #7c3aed, #4c1d95)",
    border: "none",
    borderRadius: 12,
    color: "#f3e8ff",
    fontSize: 16,
    letterSpacing: "0.1em",
    fontFamily: "'Noto Serif JP', serif",
    transition: "transform 0.1s",
  },
  error: {
    color: "#ff8a80",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 12,
  },
  resultTitle: {
    fontFamily: "'Noto Serif JP', serif",
    fontSize: 20,
    fontWeight: 600,
    color: "#e8d5ff",
    margin: "0 0 12px",
  },
  scoreRow: {
    display: "flex",
    justifyContent: "center",
    gap: 4,
    marginBottom: 4,
  },
  scoreLabel: {
    fontSize: 12,
    color: "rgba(200,180,255,0.6)",
    margin: 0,
  },
  cardLabel: {
    fontSize: 13,
    color: "#b48eff",
    letterSpacing: "0.08em",
    marginBottom: 10,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 1.85,
    color: "#ddd0f5",
    margin: 0,
  },
  luckyLabel: {
    fontSize: 12,
    color: "rgba(200,180,255,0.6)",
    marginBottom: 8,
  },
  luckyValue: {
    fontSize: 17,
    fontWeight: 600,
    color: "#e8d5ff",
    letterSpacing: "0.06em",
  },
  resetBtn: {
    width: "100%",
    padding: "14px",
    background: "transparent",
    border: "1px solid rgba(180,140,255,0.4)",
    borderRadius: 12,
    color: "#c8a8ff",
    fontSize: 15,
    letterSpacing: "0.1em",
    fontFamily: "'Noto Serif JP', serif",
    cursor: "pointer",
    marginTop: 4,
  },
};
