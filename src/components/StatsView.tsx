import { useMemo, useRef, useState } from 'react';
import { LEVELS } from '../generation/types';
import type { StatsData, ResultRecord } from '../stats/stats';
import { topMistakes } from '../stats/stats';
import { renderMath } from '../latex/render';
import { MathView } from './MathView';
import { CheckIcon, CopyIcon } from './icons';

interface Props {
  stats: StatsData;
  onReset: () => void;
  onClose: () => void;
}

function formatTime(ms: number): string {
  const s = Math.round(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h) return `${h}h ${m}m`;
  if (m) return `${m}m ${s % 60}s`;
  return `${s}s`;
}

function ago(t: number): string {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function StatsView({ stats, onReset, onClose }: Props) {
  const [confirm, setConfirm] = useState(false);
  const unassisted = stats.history.filter((r) => !r.assisted);
  const recent = unassisted.slice(-50);
  const avgCpm = recent.length ? recent.reduce((s, r) => s + r.cpm, 0) / recent.length : 0;
  const accuracy = stats.keystrokes ? stats.correctKeystrokes / stats.keystrokes : 0;
  const mistakes = topMistakes(stats, 8);
  const history = [...stats.history].reverse().slice(0, 25);

  if (!stats.completed && !stats.skipped) {
    return (
      <section className="stats empty-stats" aria-label="Statistics">
        <p>No practice yet. Complete an expression and your numbers will show up here.</p>
        <button className="text-button" onClick={onClose}>
          start typing
        </button>
      </section>
    );
  }

  return (
    <section className="stats" aria-label="Statistics">
      <div className="stat-row">
        <Stat value={Math.round(avgCpm)} label="avg cpm, last 50" />
        <Stat value={`${Math.round(accuracy * 100)}%`} label="accuracy" />
        <Stat value={stats.completed - stats.assisted} label={`completed${stats.assisted ? `, +${stats.assisted} assisted` : ''}`} />
        <Stat value={formatTime(stats.ms)} label="practice time" />
      </div>

      {recent.length >= 2 && (
        <div className="stats-block">
          <h2>cpm, recent unassisted</h2>
          <Sparkline points={recent} />
        </div>
      )}

      <div className="stats-columns">
        <div className="stats-block">
          <h2>personal bests</h2>
          <table className="pb-table">
            <thead>
              <tr>
                <th scope="col">difficulty</th>
                <th scope="col">best</th>
                <th scope="col">avg</th>
                <th scope="col">done</th>
              </tr>
            </thead>
            <tbody>
              {stats.levels.map((l, i) => {
                const n = l.completed - l.assisted;
                return (
                  <tr key={i}>
                    <th scope="row">{LEVELS[i]}</th>
                    <td>{l.bestCpm ? Math.round(l.bestCpm) : '–'}</td>
                    <td>{n ? Math.round(l.sumCpm / n) : '–'}</td>
                    <td>{l.completed || '–'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="stats-block">
          <h2>most mistyped</h2>
          {mistakes.length ? (
            <ul className="mistakes">
              {mistakes.map(([cmd, n]) => (
                <li key={cmd}>
                  <code>{cmd}</code>
                  <span className="bar" aria-hidden="true">
                    <span style={{ transform: `scaleX(${n / mistakes[0][1]})` }} />
                  </span>
                  <span className="count">{n}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Nothing yet. Clean typing.</p>
          )}
          {mistakes.length > 0 && <p className="muted small">New expressions lean toward these.</p>}
        </div>
      </div>

      <div className="stats-block">
        <h2>recent</h2>
        <ul className="history">
          {history.map((r) => (
            <HistoryRow key={r.at + r.latex} r={r} />
          ))}
        </ul>
      </div>

      <div className="stats-foot">
        {confirm ? (
          <>
            <span>Erase all progress?</span>
            <button className="text-button danger" onClick={() => (setConfirm(false), onReset())}>
              erase
            </button>
            <button className="text-button" onClick={() => setConfirm(false)}>
              keep
            </button>
          </>
        ) : (
          <button className="text-button" onClick={() => setConfirm(true)}>
            reset progress
          </button>
        )}
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function HistoryRow({ r }: { r: ResultRecord }) {
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => {
    try {
      return renderMath(r.latex);
    } catch {
      return '';
    }
  }, [r.latex]);
  const copy = () => {
    navigator.clipboard?.writeText(r.latex).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      },
      () => {},
    );
  };
  return (
    <li>
      <MathView html={html} className="history-math" minScale={0.3} />
      <span className="history-meta">
        <span>
          <b>{r.cpm}</b> cpm
        </span>
        <span>
          <b>{Math.round(r.accuracy * 100)}</b>%
        </span>
        <span className="muted">{LEVELS[r.level]}</span>
        {r.assisted && <span className="assisted-tag">assisted</span>}
        <span className="muted">{ago(r.at)}</span>
        <button className="icon small" onClick={copy} title="copy LaTeX" aria-label="Copy LaTeX source">
          {copied ? <CheckIcon /> : <CopyIcon />}
        </button>
      </span>
    </li>
  );
}

function Sparkline({ points }: { points: ResultRecord[] }) {
  const W = 800;
  const H = 120;
  const PAD = 8;
  const [hover, setHover] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const max = Math.max(...points.map((p) => p.cpm)) * 1.08;
  const min = Math.min(...points.map((p) => p.cpm)) * 0.9;
  const x = (i: number) => PAD + (i / (points.length - 1)) * (W - 2 * PAD);
  const y = (v: number) => H - PAD - ((v - min) / (max - min || 1)) * (H - 2 * PAD);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.cpm).toFixed(1)}`).join('');
  const onMove = (e: React.PointerEvent) => {
    const rect = svg.current!.getBoundingClientRect();
    const rel = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((rel - PAD) / (W - 2 * PAD)) * (points.length - 1));
    setHover(Math.max(0, Math.min(points.length - 1, i)));
  };
  const h = hover !== null ? points[hover] : null;
  return (
    <div className="spark">
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`CPM over the last ${points.length} unassisted expressions, from ${points[0].cpm} to ${points[points.length - 1].cpm}`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <path d={d} className="spark-line" vectorEffect="non-scaling-stroke" />
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={0} y2={H} className="spark-cross" vectorEffect="non-scaling-stroke" />}
      </svg>
      {h && hover !== null && (
        <div className="spark-tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(h.cpm) / H) * 100}%` }}>
          <b>{h.cpm}</b> cpm · {Math.round(h.accuracy * 100)}% · {LEVELS[h.level]}
        </div>
      )}
      {hover !== null && <span className="spark-dot" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(points[hover].cpm) / H) * 100}%` }} />}
    </div>
  );
}
