import { useEffect, useMemo, useRef, useState } from "react";
import levelsRaw from "./data/levels.json";
import questionsRaw from "./data/questions.json";
import { CHECKS, EXAMPLES, GAMES, INSERTS, LEVEL_NAMES, RANKS, type Check } from "./data/extra";
import { WIDGETS } from "./components/Widgets";

type Card = { t: string; v: string; w: string; h: string; m: string; ex?: string; check?: Check | null; game?: string };
type Level = { t: string; s: string; q: string[]; cards: Card[] };
type Q = { th: string; q: string; o: string[]; a: number; e: string };
type Save = { xp: number; lv: Record<number, { stars: number; best: number }>; boss?: number; seen?: Record<string, 1> };

const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const PASS = 0.7;

// Assemble les niveaux : cartes du cours + question de validation + exemples + mini-jeux.
const LEVELS: Level[] = (levelsRaw as Level[]).map((l, li) => {
  const cards: Card[] = l.cards.map((c, ci) => {
    const card: Card = { ...c, check: CHECKS[li]?.[ci] ?? null };
    if (c.w === "gameMes") { card.w = ""; card.game = "mesure"; }
    if (c.w === "gameJus") { card.w = ""; card.game = "justif"; }
    const ex = EXAMPLES.find(([a, b]) => a === li && b === ci);
    if (ex) card.ex = ex[2];
    return card;
  });
  INSERTS.filter(([a]) => a === li).sort((x, y) => y[1] - x[1]).forEach(([, pos, id, memo]) => {
    cards.splice(pos, 0, { t: GAMES[id].title, v: "", w: "", h: `<p>${GAMES[id].intro} Termine le jeu pour continuer.</p>`, m: memo, game: id, check: null });
  });
  return { ...l, cards };
});
const QUESTIONS = questionsRaw as Q[];
const qFor = (li: number) => QUESTIONS.filter((q) => LEVELS[li].q.includes(q.th));

function load(): Save { try { return { xp: 0, lv: {}, ...JSON.parse(localStorage.getItem("ci-jeu-v1") || "{}") }; } catch { return { xp: 0, lv: {} }; } }

type View = { k: "map" } | { k: "intro"; li: number } | { k: "card"; li: number; ci: number } | { k: "quiz"; li: number | "boss"; retry?: Q[] };

export default function App() {
  const [save, setSave] = useState<Save>(load);
  const [view, setView] = useState<View>({ k: "map" });
  useEffect(() => { try { localStorage.setItem("ci-jeu-v1", JSON.stringify(save)); } catch { /* stockage indisponible */ } }, [save]);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  const addXp = (n: number) => setSave((s) => ({ ...s, xp: s.xp + n }));
  const unlocked = (li: number) => li === 0 || (save.lv[li - 1]?.stars ?? 0) > 0;
  const bossOpen = (save.lv[LEVELS.length - 1]?.stars ?? 0) > 0;

  return (
    <>
      <TopBar xp={save.xp} onHome={() => setView({ k: "map" })} />
      <main className="pad"><div className="wrap">
        {view.k === "map" && <MapView save={save} unlocked={unlocked} bossOpen={bossOpen} go={setView} />}
        {view.k === "intro" && <Intro li={view.li} done={!!save.lv[view.li]} go={setView} />}
        {view.k === "card" && <CardView key={`${view.li}-${view.ci}`} li={view.li} ci={view.ci} go={setView} addXp={addXp}
          seen={!!save.seen?.[`${view.li}-${view.ci}`]} markSeen={() => setSave((s) => ({ ...s, seen: { ...s.seen, [`${view.li}-${view.ci}`]: 1 } }))} />}
        {view.k === "quiz" && <Quiz key={JSON.stringify(view)} li={view.li} retry={view.retry} save={save} setSave={setSave} go={setView} />}
      </div></main>
    </>
  );
}

function rankOf(xp: number) {
  let i = 0; RANKS.forEach(([v], k) => { if (xp >= v) i = k; });
  const next = RANKS[i + 1];
  return { name: RANKS[i][1], pct: next ? ((xp - RANKS[i][0]) / (next[0] - RANKS[i][0])) * 100 : 100, next };
}

function TopBar({ xp, onHome }: { xp: number; onHome: () => void }) {
  const r = rankOf(xp);
  return (
    <header className="top pad"><div className="wrap">
      <button className="home" onClick={onHome}>Commerce<span> international</span></button>
      <div className="xpbox"><span className="rank">{r.name}</span><div className="xpbar"><i style={{ width: `${r.pct}%` }} /></div><b>{xp} XP</b></div>
    </div></header>
  );
}

function Stars({ n, size = 18 }: { n: number; size?: number }) {
  return <span className="stars" aria-label={`${n} étoile${n > 1 ? "s" : ""} sur 3`}>{[0, 1, 2].map((i) => (
    <svg key={i} width={size} height={size} viewBox="0 0 24 24"><path d="M12 2l3 6.9 7.5.6-5.7 4.9 1.8 7.4L12 17.8 5.4 21.8l1.8-7.4L1.5 9.5 9 8.9z" className={i < n ? "on" : ""} /></svg>))}</span>;
}

function MapView({ save, unlocked, bossOpen, go }: { save: Save; unlocked: (i: number) => boolean; bossOpen: boolean; go: (v: View) => void }) {
  const done = LEVELS.filter((_, i) => save.lv[i]?.stars).length;
  const current = LEVELS.findIndex((_, i) => !save.lv[i]?.stars);
  const nodes = [...LEVELS.map((l, i) => ({ i, name: LEVEL_NAMES[i], sub: l.t })), { i: -1, name: "Le boss final", sub: `${QUESTIONS.length} questions de tout le cours` }];
  const H = 150;
  const xs = nodes.map((_, k) => (k % 2 === 0 ? 28 : 72));
  const path = nodes.map((_, k) => `${k === 0 ? "M" : ""}${xs[k]} ${k * H + 60}`).reduce((acc, p, k) => k === 0 ? p : `${acc} C ${xs[k - 1]} ${(k - 1) * H + 60 + H / 2}, ${xs[k]} ${k * H + 60 - H / 2}, ${p}`, "");
  return (
    <>
      <section className="hero">
        <div>
          <h1>Le jeu du commerce international</h1>
          <p>8 niveaux pour maîtriser tout le cours, puis un boss final. Chaque carte se valide par une question ou un mini-jeu. Chaque niveau se termine par un quiz : il faut <b>70 %</b> pour débloquer le suivant.</p>
          <button className="btn dark" onClick={() => go(current === -1 ? { k: "quiz", li: "boss" } : { k: "intro", li: current })}>
            {current === -1 ? "Affronter le boss final" : done ? `Continuer : niveau ${current + 1}` : "Commencer le niveau 1"}
          </button>
        </div>
        <div className="herostats">
          <div><span className="big w">{done}/8</span><span>niveaux réussis</span></div>
          <div><span className="big w">{Object.values(save.lv).reduce((a, b) => a + b.stars, 0)}/24</span><span>étoiles</span></div>
          <div><span className="big w">{save.boss ?? 0}%</span><span>meilleur score au boss</span></div>
        </div>
      </section>
      <div className="map" style={{ height: nodes.length * H + 20 }}>
        <svg className="path" viewBox={`0 0 100 ${nodes.length * H + 20}`} preserveAspectRatio="none"><path d={path} /></svg>
        {nodes.map((n, k) => {
          const boss = n.i === -1, open = boss ? bossOpen : unlocked(n.i), st = boss ? 0 : save.lv[n.i]?.stars ?? 0, cur = !boss && n.i === current;
          return (
            <button key={k} className={`node ${open ? "open" : "locked"} ${cur ? "cur" : ""} ${boss ? "boss" : ""} ${k % 2 ? "r" : "l"}`} style={{ top: k * H + 18, left: `${xs[k]}%` }}
              disabled={!open} onClick={() => go(boss ? { k: "quiz", li: "boss" } : { k: "intro", li: n.i })}>
              <span className="disc">{open ? (boss ? "★" : n.i + 1) : <Lock />}</span>
              <span className="lbl"><b>{boss ? "Boss" : `Niveau ${n.i + 1}`} · {n.name}</b><span>{n.sub}</span>{!boss && st > 0 && <Stars n={st} />}{!open && <em>{boss ? "Termine le niveau 8" : `Réussis le niveau ${n.i}`}</em>}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
const Lock = () => <svg width="22" height="22" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor" /><path d="M8 10V7a4 4 0 018 0v3" stroke="currentColor" strokeWidth="2.4" fill="none" /></svg>;

function Intro({ li, done, go }: { li: number; done: boolean; go: (v: View) => void }) {
  const L = LEVELS[li];
  return (
    <section className="stage intro">
      <span className="tag">Niveau {li + 1} · {LEVEL_NAMES[li]}</span>
      <h2>{L.t}</h2>
      <p className="lead">{L.s}</p>
      <h3>Ta mission</h3>
      <ol className="mission">{L.cards.map((c) => <li key={c.t}>{c.t}</li>)}<li><b>Quiz du niveau : {qFor(li).length} questions, 70 % pour réussir</b></li></ol>
      <div className="row">
        <button className="btn fill" onClick={() => go({ k: "card", li, ci: 0 })}>{done ? "Revoir le cours" : "C'est parti"}</button>
        {done && <button className="btn" onClick={() => go({ k: "quiz", li })}>Refaire le quiz</button>}
        <button className="btn" onClick={() => go({ k: "map" })}>Retour à la carte</button>
      </div>
    </section>
  );
}

function CardView({ li, ci, go, addXp, seen, markSeen }: { li: number; ci: number; go: (v: View) => void; addXp: (n: number) => void; seen: boolean; markSeen: () => void }) {
  const L = LEVELS[li], c = L.cards[ci], n = L.cards.length;
  const [checkOk, setCheckOk] = useState(!c.check || seen);
  const [gameOk, setGameOk] = useState(!c.game || seen);
  const [rcTotal, setRcTotal] = useState(0);
  const [rcOpen, setRcOpen] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { setRcTotal(body.current?.querySelectorAll("button.rc").length ?? 0); }, []);
  const revealOk = seen || rcOpen >= rcTotal;
  const ok = checkOk && gameOk && revealOk;
  useEffect(() => { if (ok && !seen) markSeen(); }, [ok]); // eslint-disable-line
  const onBody = (e: React.MouseEvent) => {
    const rc = (e.target as HTMLElement).closest("button.rc");
    if (rc && !rc.classList.contains("on")) { rc.classList.add("on"); setRcOpen((x) => x + 1); }
    const fb = (e.target as HTMLElement).closest(".fbtn");
    if (fb) fb.parentElement?.classList.toggle("on");
  };
  const Widget = c.w ? WIDGETS[c.w] : null;
  const next = () => (ci < n - 1 ? go({ k: "card", li, ci: ci + 1 }) : go({ k: "quiz", li }));
  const missing = !revealOk ? `Ouvre toutes les cartes (${rcOpen}/${rcTotal})` : !gameOk ? "Termine le jeu" : !checkOk ? "Réponds juste à la question de validation" : "";
  return (
    <section className="stage">
      <div className="shead"><span>Niveau {li + 1} · {LEVEL_NAMES[li]}</span><span className="nw">Carte {ci + 1} / {n}</span></div>
      <div className="bar"><i style={{ width: `${((ci + (ok ? 1 : 0.5)) / (n + 1)) * 100}%` }} /></div>
      <div className="sbody">
        <h2>{c.t}</h2>
        {c.v && <div className="vis" dangerouslySetInnerHTML={{ __html: c.v }} />}
        {Widget && <div className="vis"><Widget /></div>}
        {c.game && <div dangerouslySetInnerHTML={{ __html: c.h }} />}
        {c.game && <Game id={c.game} done={gameOk} onDone={() => setGameOk(true)} addXp={addXp} />}
        {!c.game && <div ref={body} onClick={onBody} dangerouslySetInnerHTML={{ __html: c.h }} />}
        {c.ex && <div className="ex" dangerouslySetInnerHTML={{ __html: c.ex }} />}
        {c.m && <div className="memo">{c.m}</div>}
        {c.check && <CheckBox c={c.check} solved={checkOk} onSolve={(first) => { setCheckOk(true); if (first) addXp(10); }} />}
      </div>
      <div className="snav">
        <button className="btn" onClick={() => (ci > 0 ? go({ k: "card", li, ci: ci - 1 }) : go({ k: "intro", li }))}>← Retour</button>
        <div className="navr">{!ok && <span className="miss">{missing}</span>}
          <button className="btn fill" disabled={!ok} onClick={next}>{ci < n - 1 ? "Carte suivante →" : "Passer au quiz du niveau →"}</button></div>
      </div>
    </section>
  );
}

function CheckBox({ c, solved, onSolve }: { c: Check; solved: boolean; onSolve: (first: boolean) => void }) {
  const opts = useMemo(() => shuffle(c.o.map((x, i) => ({ x, ok: i === 0 }))), [c]);
  const [bad, setBad] = useState<number[]>([]);
  const [good, setGood] = useState(solved);
  return (
    <div className="check">
      <span className="ctag">Question de validation</span>
      <p className="cq">{c.q}</p>
      <div className="opts">{opts.map((o, k) => (
        <button key={k} className={`opt ${good && o.ok ? "good" : ""} ${bad.includes(k) ? "bad" : ""}`} disabled={good || bad.includes(k)}
          onClick={() => { if (o.ok) { setGood(true); onSolve(bad.length === 0); } else setBad([...bad, k]); }}>{o.x}</button>))}</div>
      {good && <div className="exp ok"><b>Validé{bad.length === 0 ? " · +10 XP" : ""}.</b> {c.e}</div>}
      {!good && bad.length > 0 && <div className="exp"><b>Pas tout à fait.</b> Relis la carte et réessaie.</div>}
    </div>
  );
}

function Game({ id, done, onDone, addXp }: { id: string; done: boolean; onDone: () => void; addXp: (n: number) => void }) {
  const G = GAMES[id];
  const [items, setItems] = useState(() => shuffle(G.items));
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  if (i >= items.length) return (
    <div className="vis"><div className="wd game">
      <div className="big">{ok}/{items.length}</div>
      <div className="out">{ok === items.length ? "Parfait, carte validée." : "Jeu terminé. Relis les explications si besoin."}</div>
      <button className="btn" onClick={() => { setItems(shuffle(G.items)); setI(0); setOk(0); setPick(null); }}>Rejouer</button>
    </div></div>
  );
  const it = items[i];
  return (
    <div className="vis"><div className="wd game">
      <span className="note">{i + 1} / {items.length} · {ok} juste{ok > 1 ? "s" : ""}{done ? " · déjà validé" : ""}</span>
      <div className="item">{it[0]}</div>
      <div className="ch">{G.cats.map((cat, k) => (
        <button key={cat} disabled={pick !== null} className={pick !== null && k === it[1] ? "good" : pick === k ? "bad" : ""}
          onClick={() => { setPick(k); if (k === it[1]) { setOk(ok + 1); addXp(5); } }}>{cat}</button>))}</div>
      {pick !== null && <>
        <div className="out">{pick === it[1] ? "Juste. " : `Non : ${G.cats[it[1]]}. `}{it[2]}</div>
        <button className="btn fill" onClick={() => { setPick(null); if (i + 1 >= items.length) onDone(); setI(i + 1); }}>{i + 1 < items.length ? "Suivant" : "Terminer"}</button>
      </>}
    </div></div>
  );
}

function Quiz({ li, retry, save, setSave, go }: { li: number | "boss"; retry?: Q[]; save: Save; setSave: React.Dispatch<React.SetStateAction<Save>>; go: (v: View) => void }) {
  const boss = li === "boss";
  const list = useMemo(() => shuffle(retry ?? (boss ? QUESTIONS : qFor(li as number))).map((q) => ({ ...q, opts: shuffle(q.o.map((x, k) => ({ x, ok: k === q.a }))) })), []); // eslint-disable-line
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [wrong, setWrong] = useState<Q[]>([]);
  const [saved, setSaved] = useState(false);
  const n = list.length;
  const finished = i >= n;
  const pct = Math.round((score / n) * 100);
  const pass = score / n >= PASS;
  const stars = pct === 100 ? 3 : pct >= 85 ? 2 : pass ? 1 : 0;
  useEffect(() => {
    if (finished && !saved) {
      setSaved(true);
      setSave((s) => {
        if (boss) return { ...s, boss: Math.max(s.boss ?? 0, pct), xp: s.xp + (pass ? 100 : 0) };
        if (retry) return s;
        const prev = s.lv[li as number];
        const first = !prev && pass;
        return { ...s, xp: s.xp + (first ? 50 : 0), lv: pass ? { ...s.lv, [li as number]: { stars: Math.max(prev?.stars ?? 0, stars), best: Math.max(prev?.best ?? 0, pct) } } : s.lv };
      });
    }
  }, [finished]); // eslint-disable-line

  if (finished) {
    const L = typeof li === "number" ? li : -1;
    return (
      <section className="stage result">
        {pass && <Confetti />}
        <span className="tag">{boss ? "Boss final" : retry ? "Révision des erreurs" : `Fin du niveau ${L + 1}`}</span>
        <div className="score">{pct} %</div>
        {!retry && <Stars n={stars} size={34} />}
        <p className="lead">{retry ? `${score}/${n} corrigées.` : pass ? (boss ? "Boss vaincu. Tu maîtrises le cours." : L < LEVELS.length - 1 ? `Niveau réussi. Le niveau ${L + 2} est débloqué.` : "Niveau réussi. Le boss final est débloqué.") : "Il faut 70 % pour réussir. Revois tes erreurs, puis retente."}</p>
        {wrong.length > 0 && <div className="rev"><h3>À revoir</h3>{wrong.map((q) => <p key={q.q}><b>{q.q}</b><br />Réponse : {q.o[q.a]}. {q.e}</p>)}</div>}
        <div className="row">
          {pass && !boss && !retry && L < LEVELS.length - 1 && <button className="btn fill" onClick={() => go({ k: "intro", li: L + 1 })}>Niveau suivant →</button>}
          {pass && L === LEVELS.length - 1 && !retry && <button className="btn fill" onClick={() => go({ k: "quiz", li: "boss" })}>Affronter le boss final →</button>}
          {wrong.length > 0 && <button className={`btn ${pass ? "" : "fill"}`} onClick={() => go({ k: "quiz", li, retry: wrong })}>Refaire mes erreurs</button>}
          {(!pass || boss) && <button className="btn" onClick={() => go({ k: "quiz", li })}>Retenter {boss ? "le boss" : "le quiz"}</button>}
          {!boss && <button className="btn" onClick={() => go({ k: "card", li: L, ci: 0 })}>Revoir le cours</button>}
          <button className="btn" onClick={() => go({ k: "map" })}>Carte du jeu</button>
        </div>
      </section>
    );
  }
  const q = list[i];
  return (
    <section className="stage">
      <div className="shead"><span>{boss ? "Boss final" : `Quiz · niveau ${(li as number) + 1}`}</span><span className="nw">{i + 1} / {n}</span></div>
      <div className="bar"><i style={{ width: `${(i / n) * 100}%` }} /></div>
      <div className="sbody">
        <div className="qmeta"><span className="tag">{q.th}</span><span>Score {score}</span>{combo >= 2 && <span className="combo">Série × {combo}</span>}</div>
        <p className="qq">{q.q}</p>
        <div className="opts">{q.opts.map((o, k) => (
          <button key={k} disabled={pick !== null} className={`opt ${pick !== null && o.ok ? "good" : ""} ${pick === k && !o.ok ? "bad" : ""}`}
            onClick={() => { setPick(k); if (o.ok) { setScore(score + 1); setCombo(combo + 1); setSave((s) => ({ ...s, xp: s.xp + 10 })); } else { setCombo(0); setWrong([...wrong, q]); } }}>{o.x}</button>))}</div>
        {pick !== null && <>
          <div className={`exp ${q.opts[pick].ok ? "ok" : ""}`}><b>{q.opts[pick].ok ? "Juste · +10 XP." : "Pas tout à fait."}</b> {q.e}</div>
          <div className="row"><button className="btn fill" onClick={() => { setPick(null); setI(i + 1); }} autoFocus>{i + 1 < n ? "Question suivante" : "Voir le résultat"}</button></div>
        </>}
      </div>
      <div className="snav"><button className="btn" onClick={() => go({ k: "map" })}>Quitter le quiz</button><span className="note">{save.xp} XP</span></div>
    </section>
  );
}

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 40 }, (_, k) => ({ l: Math.random() * 100, d: Math.random() * 0.8, c: ["#e63a0e", "#120d0b", "#ffb703", "#0b7a3e"][k % 4], r: Math.random() * 360 })), []);
  return <div className="confetti" aria-hidden="true">{bits.map((b, k) => <i key={k} style={{ left: `${b.l}%`, animationDelay: `${b.d}s`, background: b.c, transform: `rotate(${b.r}deg)` }} />)}</div>;
}
