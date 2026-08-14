import React, { useState } from "react";
import { Pin, Copy, Check, Sparkles, Send } from "lucide-react";

const RELATIONS = ["老板/上级", "同事", "伴侣", "朋友", "客户", "长辈/父母", "其他"];

const NOTE_COLORS = [
  { bg: "#F4D35E", ink: "#3A2E05", rotate: -2.5 },
  { bg: "#EE964B", ink: "#3A1F05", rotate: 1.8 },
  { bg: "#6FCF97", ink: "#0B3320", rotate: -1.2 },
  { bg: "#8AB6D6", ink: "#0B2233", rotate: 2.2 },
];

export default function App() {
  const [incoming, setIncoming] = useState("");
  const [relation, setRelation] = useState("老板/上级");
  const [goal, setGoal] = useState("");
  const [tone, setTone] = useState(50);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [replies, setReplies] = useState(null);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [copyFailedIdx, setCopyFailedIdx] = useState(null);

  const toneLabel = tone < 33 ? "偏委婉" : tone > 66 ? "偏直接" : "适中";

  async function handleGenerate() {
    if (!incoming.trim() || loading) return;
    setLoading(true);
    setError("");
    setReplies(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incoming: incoming.trim(),
          relation,
          goal: goal.trim(),
          tone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "生成失败");
      if (!Array.isArray(data.replies) || data.replies.length === 0) throw new Error("empty");
      setReplies(data.replies);
    } catch (e) {
      setError("生成失败了，可能是消息里有敏感内容，或者网络波动，再试一次？");
    } finally {
      setLoading(false);
    }
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {
      // 继续走降级方案
    }
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const success = document.execCommand("copy");
      document.body.removeChild(textarea);
      return success;
    } catch (e) {
      return false;
    }
  }

  async function handleCopy(text, idx) {
    const ok = await copyText(text);
    if (ok) {
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx((c) => (c === idx ? null : c)), 1500);
    } else {
      setCopyFailedIdx(idx);
      setTimeout(() => setCopyFailedIdx((c) => (c === idx ? null : c)), 2000);
    }
  }

  return (
    <div
      style={{
        "--bg": "#14181f",
        "--panel": "#1c212b",
        "--ink": "#EDEAE2",
        "--muted": "#8A93A6",
        "--line": "rgba(237,234,226,0.12)",
        "--accent": "#EE964B",
      }}
      className="mh-root"
    >
      <style>{`
        * { box-sizing: border-box; }
        html, body, #root { height: 100%; }
        .mh-root {
          background: var(--bg);
          color: var(--ink);
          min-height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
          padding: 40px 20px 60px;
        }
        .mh-wrap { max-width: 1060px; margin: 0 auto; }
        .mh-header { text-align: center; margin-bottom: 36px; }
        .mh-title {
          font-family: "Songti SC", "STSong", "Noto Serif SC", serif;
          font-size: 42px;
          letter-spacing: 4px;
          margin: 0 0 10px;
          color: var(--ink);
        }
        .mh-title span { color: var(--accent); }
        .mh-sub { color: var(--muted); font-size: 14px; letter-spacing: 1px; }
        .mh-grid {
          display: grid;
          grid-template-columns: minmax(280px, 380px) 1fr;
          gap: 28px;
          align-items: start;
        }
        @media (max-width: 760px) { .mh-grid { grid-template-columns: 1fr; } }
        .mh-panel { background: var(--panel); border: 1px solid var(--line); border-radius: 4px; padding: 24px; }
        .mh-label {
          font-size: 12px; color: var(--muted); letter-spacing: 2px;
          text-transform: uppercase; margin-bottom: 8px; display: block;
        }
        .mh-quote-box { position: relative; margin-bottom: 20px; }
        .mh-textarea {
          width: 100%; min-height: 120px; background: transparent; border: none;
          border-left: 2px solid var(--accent); padding: 4px 0 4px 16px; color: var(--ink);
          font-family: "Songti SC", "STSong", "Noto Serif SC", serif; font-size: 17px;
          line-height: 1.7; resize: vertical;
        }
        .mh-textarea::placeholder { color: #565f70; font-family: inherit; }
        .mh-textarea:focus { outline: none; border-left-color: #F4D35E; }
        .mh-field { margin-bottom: 18px; }
        .mh-select, .mh-input {
          width: 100%; background: var(--bg); border: 1px solid var(--line); border-radius: 3px;
          color: var(--ink); padding: 9px 10px; font-size: 14px; font-family: inherit;
        }
        .mh-select:focus, .mh-input:focus { outline: none; border-color: var(--accent); }
        .mh-slider-row { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); margin-bottom: 6px; letter-spacing: 1px; }
        .mh-slider {
          width: 100%; appearance: none; height: 3px; border-radius: 2px;
          background: linear-gradient(90deg, #8AB6D6, #6FCF97 40%, #EE964B 70%, #F4D35E); outline: none;
        }
        .mh-slider::-webkit-slider-thumb {
          appearance: none; width: 16px; height: 16px; border-radius: 50%;
          background: var(--ink); border: 3px solid var(--bg); cursor: pointer; margin-top: -1px;
        }
        .mh-tone-tag { text-align: center; font-size: 12px; color: var(--muted); margin-top: 6px; }
        .mh-btn {
          width: 100%; background: var(--accent); color: #201206; border: none; border-radius: 3px;
          padding: 13px; font-size: 15px; font-weight: 600; letter-spacing: 1px; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: filter 0.15s ease, transform 0.1s ease;
        }
        .mh-btn:hover:not(:disabled) { filter: brightness(1.08); }
        .mh-btn:active:not(:disabled) { transform: scale(0.98); }
        .mh-btn:disabled { opacity: 0.55; cursor: not-allowed; }
        .mh-board {
          background: var(--panel); border: 1px solid var(--line); border-radius: 4px;
          min-height: 420px; padding: 28px;
          background-image: radial-gradient(rgba(237,234,226,0.035) 1px, transparent 1px);
          background-size: 14px 14px;
        }
        .mh-empty {
          height: 100%; min-height: 360px; display: flex; flex-direction: column;
          align-items: center; justify-content: center; color: var(--muted); gap: 10px; text-align: center;
        }
        .mh-empty-title { font-size: 15px; color: var(--ink); font-family: "Songti SC", "STSong", serif; }
        .mh-empty-sub { font-size: 13px; max-width: 260px; line-height: 1.6; }
        .mh-notes { display: grid; grid-template-columns: repeat(2, 1fr); gap: 22px; }
        @media (max-width: 560px) { .mh-notes { grid-template-columns: 1fr; } }
        .mh-note {
          border-radius: 2px; padding: 18px 16px 14px; position: relative;
          box-shadow: 0 8px 16px rgba(0,0,0,0.35); min-height: 150px; display: flex; flex-direction: column;
        }
        .mh-pin {
          position: absolute; top: -8px; left: 50%; transform: translateX(-50%);
          width: 14px; height: 14px; border-radius: 50%; background: #d64545;
          box-shadow: 0 2px 3px rgba(0,0,0,0.4), inset 0 -2px 2px rgba(0,0,0,0.25);
        }
        .mh-note-strategy { font-size: 11px; font-weight: 700; letter-spacing: 1px; margin-bottom: 8px; display: inline-block; }
        .mh-note-reply { font-family: "Songti SC", "STSong", "Noto Serif SC", serif; font-size: 15px; line-height: 1.6; flex: 1; margin-bottom: 10px; white-space: pre-wrap; }
        .mh-note-reason { font-size: 11.5px; opacity: 0.72; margin-bottom: 10px; line-height: 1.5; }
        .mh-note-copy {
          align-self: flex-end; display: flex; align-items: center; gap: 5px; font-size: 11px;
          background: rgba(0,0,0,0.12); border: none; border-radius: 3px; padding: 5px 9px; cursor: pointer; color: inherit;
        }
        .mh-note-copy:hover { background: rgba(0,0,0,0.2); }
        .mh-skeleton { display: grid; grid-template-columns: repeat(2, 1fr); gap: 22px; }
        .mh-skel-card {
          height: 150px; border-radius: 2px;
          background: linear-gradient(90deg, #262c39 0%, #2c3342 50%, #262c39 100%);
          background-size: 200% 100%; animation: mh-shimmer 1.4s ease-in-out infinite;
        }
        @keyframes mh-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
        .mh-error { color: #e88; font-size: 13px; margin-top: 14px; text-align: center; }
        .mh-footer { text-align: center; color: var(--muted); font-size: 12px; margin-top: 32px; }
      `}</style>

      <div className="mh-wrap">
        <div className="mh-header">
          <h1 className="mh-title">妙<span>回</span></h1>
          <div className="mh-sub">把不知道怎么回的消息，交给它 · 4 种风格任你选</div>
        </div>

        <div className="mh-grid">
          <div className="mh-panel">
            <div className="mh-quote-box">
              <span className="mh-label">收到的话</span>
              <textarea
                className="mh-textarea"
                placeholder="把对方发来的消息粘贴在这里……"
                value={incoming}
                onChange={(e) => setIncoming(e.target.value)}
              />
            </div>

            <div className="mh-field">
              <span className="mh-label">对方是</span>
              <select className="mh-select" value={relation} onChange={(e) => setRelation(e.target.value)}>
                {RELATIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="mh-field">
              <span className="mh-label">想达到的效果（可选）</span>
              <input
                className="mh-input"
                placeholder="例如：礼貌拒绝、争取多点时间……"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              />
            </div>

            <div className="mh-field">
              <div className="mh-slider-row"><span>委婉</span><span>直接</span></div>
              <input type="range" min="0" max="100" className="mh-slider" value={tone} onChange={(e) => setTone(Number(e.target.value))} />
              <div className="mh-tone-tag">当前：{toneLabel}</div>
            </div>

            <button className="mh-btn" onClick={handleGenerate} disabled={loading || !incoming.trim()}>
              {loading ? <Sparkles size={16} /> : <Send size={16} />}
              {loading ? "正在斟酌措辞…" : "生成回复方案"}
            </button>
            {error && <div className="mh-error">{error}</div>}
          </div>

          <div className="mh-board">
            {loading && (
              <div className="mh-skeleton">
                {[0, 1, 2, 3].map((i) => <div className="mh-skel-card" key={i} />)}
              </div>
            )}

            {!loading && !replies && (
              <div className="mh-empty">
                <Pin size={22} color="var(--muted)" />
                <div className="mh-empty-title">回复方案会像便签一样贴在这里</div>
                <div className="mh-empty-sub">左边填好情况，点击生成，四种风格任你挑一个直接发出去。</div>
              </div>
            )}

            {!loading && replies && (
              <div className="mh-notes">
                {replies.map((r, idx) => {
                  const c = NOTE_COLORS[idx % NOTE_COLORS.length];
                  return (
                    <div key={idx} className="mh-note" style={{ background: c.bg, color: c.ink, transform: `rotate(${c.rotate}deg)` }}>
                      <div className="mh-pin" />
                      <span className="mh-note-strategy">{r.strategy}</span>
                      <div className="mh-note-reply">{r.reply}</div>
                      {r.reason && <div className="mh-note-reason">{r.reason}</div>}
                      <button className="mh-note-copy" onClick={() => handleCopy(r.reply, idx)}>
                        {copiedIdx === idx ? <Check size={12} /> : <Copy size={12} />}
                        {copiedIdx === idx ? "已复制" : copyFailedIdx === idx ? "请手动选中复制" : "复制"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="mh-footer">妙回 · 由 Claude 驱动</div>
      </div>
    </div>
  );
}
