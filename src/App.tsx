import { useEffect, useMemo, useRef, useState } from "react";
import courseRaw from "./data/course.json";
import questionsRaw from "./data/questions.json";
import { GAMES, RANKS, type Check } from "./data/extra";
import { WIDGETS } from "./components/Widgets";
import { BossIntro, Ending, Resume, Voyage, Welcome } from "./components/Story";
import { TextPractice, WriteBox } from "./components/Write";
import { TEXTS, type WriteQ } from "./data/writing";

type Card = { t: string; v: string; w: string; h: string; m: string; ex?: string; check?: Check | null; game?: string; write?: WriteQ; text?: string };
type Level = { name: string; t: string; s: string; q: string[]; cards: Card[]; express: Card[] };
export type Mode = "express" | "complet";
export type Scope = "all" | "ch14";
type Q = { th: string; q: string; o: string[]; a: number; e: string; core?: boolean; ref?: { li: number; set: "express" | "cards"; ci: number } };
type Save = { v?: number; xp: number; lv: Record<number, { stars: number; best: number }>; boss?: number; seen?: Record<string, 1>; name?: string; pos?: View; finished?: boolean; mode?: Mode; wrong?: number[]; scope?: Scope };

const shuffle = <T,>(a: T[]) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const PASS = 0.7;

// Tout le contenu du cours est dans course.json : cartes, schémas, validations, jeux, rédactions.
export const LEVELS = courseRaw as Level[];
const NL = LEVELS.length;
const QUESTIONS = questionsRaw as Q[];
// Version express : cartes visuelles dédiées, questions du cœur (core), boss réduit à 25 questions.
const qFor = (li: number, ex = false) => QUESTIONS.filter((q) => LEVELS[li].q.includes(q.th) && (!ex || q.core));
const cardsOf = (li: number, ex = false) => (ex ? LEVELS[li].express : LEVELS[li].cards);
const BOSS_EXPRESS = 25;
// Parcours : liste ordonnée des escales suivies. « Chapitres 1 et 4 » = escales 1 à 6 + méthode (le texte du test porte sur ces chapitres).
const ALL = LEVELS.map((_, i) => i);
const CH14 = [0, 1, 2, 3, 4, 5, LEVELS.length - 1];
export const routeOf = (sc?: Scope) => (sc === "ch14" ? CH14 : ALL);
const inRoute = (R: number[]) => (q: Q) => R.some((li) => LEVELS[li].q.includes(q.th));
const bossList = (ex: boolean, R: number[] = ALL) => { const pool = QUESTIONS.filter(inRoute(R)); return ex ? shuffle(pool.filter((q) => q.core)).slice(0, BOSS_EXPRESS) : pool; };
// Statistiques affichées à l'accueil (durées estimées : 1,5 min par carte express, 2,5 min par carte complète, 20 s par question).
export type Stats = { exCards: number; fullCards: number; core: number; total: number; bossEx: number; exMin: number; fullMin: number; levels: number };
const statsOf = (R: number[]): Stats => {
  const exCards = R.reduce((a, li) => a + LEVELS[li].express.length, 0), fullCards = R.reduce((a, li) => a + LEVELS[li].cards.length, 0);
  const pool = QUESTIONS.filter(inRoute(R)), core = pool.filter((q) => q.core).length, bossEx = Math.min(BOSS_EXPRESS, core);
  return { exCards, fullCards, core, total: pool.length, bossEx, levels: R.length, exMin: Math.round(exCards * 1.5 + (core + bossEx) * 0.33), fullMin: Math.round(fullCards * 2.5 + pool.length * 2 * 0.33) };
};
const STATS = { all: statsOf(ALL), ch14: statsOf(CH14) };

// Version 2 : l'ancienne escale 7 (change + mesure) est devenue deux escales (7 et 8), la méthode passe en 9.
function migrate(s: Save): Save {
  if (s.v === 2) return s;
  const lv: Save["lv"] = {};
  Object.entries(s.lv || {}).forEach(([k, val]) => { const i = +k; if (i <= 6) lv[i] = val; else if (i === 7) lv[8] = val; });
  const seen: Record<string, 1> = {};
  Object.keys(s.seen || {}).forEach((k) => { if (+k.split("-")[0] < 6) seen[k] = 1; });
  let pos = s.pos;
  if (pos && "li" in pos && typeof pos.li === "number" && pos.li >= 6) pos = { k: "voyage", li: 6 };
  if (pos && pos.k === "quiz" && pos.li === "boss" && !(lv[7]?.stars)) pos = { k: "voyage", li: 7 };
  return { ...s, v: 2, lv, seen, pos };
}
function load(): Save { try { return migrate({ xp: 0, lv: {}, ...JSON.parse(localStorage.getItem("ci-jeu-v1") || "{}") }); } catch { return { v: 2, xp: 0, lv: {} }; } }

type View = { k: "welcome" } | { k: "resume" } | { k: "voyage"; li: number } | { k: "bossIntro" } | { k: "ending" } | { k: "map" } | { k: "intro"; li: number } | { k: "card"; li: number; ci: number } | { k: "quiz"; li: number | "boss"; retry?: Q[] } | { k: "text"; id: string } | { k: "room" } | { k: "drill"; key: string; ids?: number[] };
type Go = (v: View) => void;

function posLabel(v?: View, R: number[] = ALL) {
  const nb = (li: number) => R.indexOf(li) + 1;
  if (!v) return "le départ";
  if (v.k === "card") return `escale ${nb(v.li)}, carte ${v.ci + 1}`;
  if (v.k === "voyage") return `l'arrivée à l'escale ${nb(v.li)}`;
  if (v.k === "quiz") return v.li === "boss" ? "le boss final" : `l'épreuve de l'escale ${nb(v.li as number)}`;
  if (v.k === "bossIntro") return "le boss final";
  return "le départ";
}

export default function App() {
  const [save, setSave] = useState<Save>(load);
  const [view, setView] = useState<View>(() => { const s = load(); return s.finished ? { k: "map" } : s.pos ? { k: "resume" } : { k: "welcome" }; });
  useEffect(() => { try { localStorage.setItem("ci-jeu-v1", JSON.stringify(save)); } catch { /* stockage indisponible */ } }, [save]);
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  const addXp = (n: number) => setSave((s) => ({ ...s, xp: s.xp + n }));
  const journey = !save.finished;
  const ex = journey && save.mode === "express";
  const R = journey ? routeOf(save.scope) : ALL;
  const num = (li: number) => R.indexOf(li) + 1;
  // En mode voyage, chaque étape est mémorisée pour reprendre au même endroit.
  const go: Go = (v) => {
    setView(v);
    if (["voyage", "card", "bossIntro"].includes(v.k) || (v.k === "quiz" && !v.retry)) setSave((s) => (s.finished ? s : { ...s, pos: v }));
  };
  const stage = view.k === "card" || view.k === "voyage" || view.k === "intro" ? num((view as { li: number }).li) : view.k === "quiz" && typeof view.li === "number" ? num(view.li) : null;

  return (
    <>
      <TopBar xp={save.xp} journey={journey} ex={ex} stage={stage} nStages={R.length} onQuiz={() => setView({ k: "room" })} onHome={() => (journey ? (save.pos ? setView({ k: "resume" }) : setView({ k: "welcome" })) : setView({ k: "map" }))} />
      <main className="pad"><div className="wrap">
        {view.k === "welcome" && <Welcome stats={STATS} nq={QUESTIONS.length} onStart={(name, mode, scope) => { setSave((s) => ({ ...s, name, mode, scope })); go({ k: "voyage", li: 0 }); }} onQuiz={(name) => { setSave((s) => ({ ...s, name })); setView({ k: "room" }); }} />}
        {view.k === "resume" && <Resume name={save.name || "Matelot"} label={posLabel(save.pos, routeOf(save.scope))} mode={save.mode ?? "complet"} scope={save.scope ?? "all"} stats={STATS[save.scope ?? "all"]} onQuiz={() => setView({ k: "room" })}
          onScope={() => { const sc: Scope = save.scope === "ch14" ? "all" : "ch14"; const r = routeOf(sc); const li = r.find((i) => !save.lv[i]?.stars);
            const v: View = li === undefined ? { k: "bossIntro" } : { k: "voyage", li }; setSave((s) => ({ ...s, scope: sc, pos: v })); setView(v); }} onGo={() => setView(save.pos ?? { k: "voyage", li: 0 })}
          onSwitch={() => { const li = save.pos && "li" in save.pos && typeof save.pos.li === "number" ? save.pos.li : save.pos?.k === "quiz" || save.pos?.k === "bossIntro" ? R[R.length - 1] : 0;
            setSave((s) => ({ ...s, mode: s.mode === "express" ? "complet" : "express", pos: { k: "voyage", li } })); setView({ k: "voyage", li }); }} />}
        {view.k === "voyage" && <Voyage li={view.li} pos={num(view.li)} n={R.length} ch14={save.scope === "ch14" && journey} name={LEVELS[view.li].name} title={LEVELS[view.li].t} sub={LEVELS[view.li].s} cards={cardsOf(view.li, ex).map((c) => c.t)} quizN={qFor(view.li, ex).length} express={ex} onGo={() => go({ k: "card", li: view.li, ci: 0 })} />}
        {view.k === "bossIntro" && <BossIntro n={bossList(ex, R).length} levels={R.length} onGo={() => go({ k: "quiz", li: "boss" })} />}
        {view.k === "ending" && <Ending name={save.name || "Matelot"} pct={save.boss ?? 0} xp={save.xp} mode={save.mode ?? "complet"} ch14={save.scope === "ch14"} onMap={() => setView({ k: "map" })} />}
        {view.k === "map" && <MapView save={save} go={setView} />}
        {view.k === "intro" && <Intro li={view.li} done={!!save.lv[view.li]} go={setView} />}
        {view.k === "card" && <CardView key={`${ex}-${view.li}-${view.ci}`} li={view.li} num={num(view.li)} ci={view.ci} ex={ex} go={go} journey={journey} addXp={addXp}
          seen={!!save.seen?.[`${ex ? "x" : ""}${view.li}-${view.ci}`]} markSeen={() => setSave((s) => ({ ...s, seen: { ...s.seen, [`${ex ? "x" : ""}${view.li}-${view.ci}`]: 1 } }))} />}
        {view.k === "text" && <section className="stage scene"><span className="tag">Entraînement libre</span><h2>{TEXTS.find((t) => t.id === view.id)!.title}</h2>
          <TextPractice key={view.id} p={TEXTS.find((t) => t.id === view.id)!} addXp={addXp} /><div className="row"><button className="btn" onClick={() => setView({ k: "map" })}>Retour à la carte libre</button></div></section>}
        {view.k === "room" && <QuizRoom save={save} go={setView} />}
        {view.k === "drill" && <Drill key={JSON.stringify(view)} k={view.key} ids={view.ids} save={save} setSave={setSave} go={setView}
          back={() => setView(journey ? (save.pos ? { k: "resume" } : { k: "welcome" }) : { k: "map" })} backLabel={journey ? (save.pos ? "Reprendre le voyage" : "Accueil") : "Carte libre"} />}
        {view.k === "quiz" && <Quiz key={JSON.stringify(view)} li={view.li} retry={view.retry} save={save} setSave={setSave} go={go} journey={journey} ex={ex} R={R} />}
      </div></main>
    </>
  );
}

function rankOf(xp: number) {
  let i = 0; RANKS.forEach(([v], k) => { if (xp >= v) i = k; });
  const next = RANKS[i + 1];
  return { name: RANKS[i][1], pct: next ? ((xp - RANKS[i][0]) / (next[0] - RANKS[i][0])) * 100 : 100, next };
}

function TopBar({ xp, journey, ex, stage, nStages, onHome, onQuiz }: { xp: number; journey: boolean; ex: boolean; stage: number | null; nStages: number; onHome: () => void; onQuiz: () => void }) {
  const r = rankOf(xp);
  return (
    <header className="top pad"><div className="wrap">
      <button className="home" onClick={onHome}>{journey ? (ex ? "Express" : "Le voyage") : "Carte libre"}{stage ? <span> · escale {stage}/{nStages}</span> : null}</button>
      <button className="qbtn" onClick={onQuiz}>Quiz</button>
      <div className="xpbox"><span className="rank">{r.name}</span><div className="xpbar"><i style={{ width: `${r.pct}%` }} /></div><b>{xp} XP</b></div>
    </div></header>
  );
}

function Stars({ n, size = 18 }: { n: number; size?: number }) {
  return <span className="stars" aria-label={`${n} étoile${n > 1 ? "s" : ""} sur 3`}>{[0, 1, 2].map((i) => (
    <svg key={i} width={size} height={size} viewBox="0 0 24 24"><path d="M12 2l3 6.9 7.5.6-5.7 4.9 1.8 7.4L12 17.8 5.4 21.8l1.8-7.4L1.5 9.5 9 8.9z" className={i < n ? "on" : ""} /></svg>))}</span>;
}

function MapView({ save, go }: { save: Save; go: Go }) {
  const unlocked = (_i: number) => true, bossOpen = true;
  const done = LEVELS.filter((_, i) => save.lv[i]?.stars).length;
  const current = LEVELS.findIndex((_, i) => !save.lv[i]?.stars);
  const nodes = [...LEVELS.map((l, i) => ({ i, name: l.name, sub: l.t })), { i: -1, name: "Le boss final", sub: `${QUESTIONS.length} questions de tout le cours` }];
  const H = 150;
  const xs = nodes.map((_, k) => (k % 2 === 0 ? 28 : 72));
  const path = nodes.map((_, k) => `${k === 0 ? "M" : ""}${xs[k]} ${k * H + 60}`).reduce((acc, p, k) => k === 0 ? p : `${acc} C ${xs[k - 1]} ${(k - 1) * H + 60 + H / 2}, ${xs[k]} ${k * H + 60 - H / 2}, ${p}`, "");
  return (
    <>
      <section className="hero">
        <div>
          <h1>Carte libre, capitaine {save.name || ""}</h1>
          <p>Le voyage est terminé : toutes les escales sont ouvertes. Revois une partie du cours, refais une épreuve ou retente le boss final pour améliorer ton score.</p>
          <div className="row"><button className="btn dark" onClick={() => go({ k: "quiz", li: "boss" })}>Retenter le boss final</button><button className="btn dark" onClick={() => go({ k: "room" })}>Salle des quiz</button></div>
        </div>
        <div className="herostats">
          <div><span className="big w">{done}/{NL}</span><span>niveaux réussis</span></div>
          <div><span className="big w">{Object.values(save.lv).reduce((a, b) => a + b.stars, 0)}/{NL * 3}</span><span>étoiles</span></div>
          <div><span className="big w">{save.boss ?? 0}%</span><span>meilleur score au boss</span></div>
        </div>
      </section>
      <section className="stage scene practice"><span className="tag">Comme au partiel</span><h2>Textes inédits à rédiger</h2>
        <p className="lead">Des textes que tu n'as jamais vus, avec des questions à rédiger toi-même, corrigées par mots-clés et réponse modèle.</p>
        <div className="row">{TEXTS.map((t) => <button key={t.id} className="btn fill" onClick={() => go({ k: "text", id: t.id })}>{t.title.split(" · ")[0]}</button>)}</div>
      </section>
      <div className="map" style={{ height: nodes.length * H + 20 }}>
        <svg className="path" viewBox={`0 0 100 ${nodes.length * H + 20}`} preserveAspectRatio="none"><path d={path} /></svg>
        {nodes.map((n, k) => {
          const boss = n.i === -1, open = boss ? bossOpen : unlocked(n.i), st = boss ? 0 : save.lv[n.i]?.stars ?? 0, cur = false;
          return (
            <button key={k} className={`node ${open ? "open" : "locked"} ${cur ? "cur" : ""} ${boss ? "boss" : ""} ${k % 2 ? "r" : "l"}`} style={{ top: k * H + 18, left: `${xs[k]}%` }}
              disabled={!open} onClick={() => go(boss ? { k: "quiz", li: "boss" } : { k: "intro", li: n.i })}>
              <span className="disc">{open ? (boss ? "★" : n.i + 1) : <Lock />}</span>
              <span className="lbl"><b>{boss ? "Boss" : `Niveau ${n.i + 1}`} · {n.name}</b><span>{n.sub}</span>{!boss && st > 0 && <Stars n={st} />}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
const Lock = () => <svg width="22" height="22" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor" /><path d="M8 10V7a4 4 0 018 0v3" stroke="currentColor" strokeWidth="2.4" fill="none" /></svg>;

function Intro({ li, done, go }: { li: number; done: boolean; go: Go }) {
  const L = LEVELS[li];
  return (
    <section className="stage intro">
      <span className="tag">Niveau {li + 1} · {LEVELS[li].name}</span>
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

function CardView({ li, num, ci, ex, go, journey, addXp, seen, markSeen }: { li: number; num: number; ci: number; ex: boolean; go: Go; journey: boolean; addXp: (n: number) => void; seen: boolean; markSeen: () => void }) {
  const cards = cardsOf(li, ex), c = cards[ci], n = cards.length;
  const [checkOk, setCheckOk] = useState(!c.check || seen);
  const [gameOk, setGameOk] = useState(!c.game || seen);
  const [writeOk, setWriteOk] = useState(!(c.write || c.text) || seen);
  const [rcTotal, setRcTotal] = useState(0);
  const [rcOpen, setRcOpen] = useState(0);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { setRcTotal(body.current?.querySelectorAll("button.rc").length ?? 0); }, []);
  const revealOk = seen || rcOpen >= rcTotal;
  const ok = checkOk && gameOk && revealOk && writeOk;
  useEffect(() => { if (ok && !seen) markSeen(); }, [ok]); // eslint-disable-line
  const onBody = (e: React.MouseEvent) => {
    const rc = (e.target as HTMLElement).closest("button.rc");
    if (rc && !rc.classList.contains("on")) { rc.classList.add("on"); setRcOpen((x) => x + 1); }
    const fb = (e.target as HTMLElement).closest(".fbtn");
    if (fb) fb.parentElement?.classList.toggle("on");
  };
  const Widget = c.w ? WIDGETS[c.w] : null;
  const next = () => (ci < n - 1 ? go({ k: "card", li, ci: ci + 1 }) : go({ k: "quiz", li }));
  const missing = !revealOk ? `Ouvre toutes les cartes (${rcOpen}/${rcTotal})` : !gameOk ? "Termine le jeu" : !writeOk ? (c.text ? "Rédige et corrige toutes les réponses" : "Rédige puis corrige ta réponse") : !checkOk ? "Réponds juste à la question de validation" : "";
  return (
    <section className="stage">
      <div className="shead"><span>Escale {num} · {LEVELS[li].name}</span><span className="nw">Carte {ci + 1} / {n}</span></div>
      <div className="bar"><i style={{ width: `${((ci + (ok ? 1 : 0.5)) / (n + 1)) * 100}%` }} /></div>
      <div className="sbody">
        <h2>{c.t}</h2>
        {c.v && <div className="vis" dangerouslySetInnerHTML={{ __html: c.v }} />}
        {Widget && <div className="vis"><Widget /></div>}
        {c.game && <div dangerouslySetInnerHTML={{ __html: c.h }} />}
        {c.game && <Game id={c.game} done={gameOk} onDone={() => setGameOk(true)} addXp={addXp} />}
        {!c.game && <div ref={body} onClick={onBody} dangerouslySetInnerHTML={{ __html: c.h }} />}
        {c.write && <WriteBox w={c.write} done={seen} addXp={addXp} onDone={() => setWriteOk(true)} />}
        {c.text && <TextPractice p={TEXTS.find((t) => t.id === c.text)!} addXp={addXp} onAllDone={() => setWriteOk(true)} />}
        {c.ex && <div className="ex" dangerouslySetInnerHTML={{ __html: c.ex }} />}
        {c.m && <div className="memo">{c.m}</div>}
        {c.check && <CheckBox c={c.check} solved={checkOk} onSolve={(first) => { setCheckOk(true); if (first) addXp(10); }} />}
      </div>
      <div className="snav">
        <button className="btn" onClick={() => (ci > 0 ? go({ k: "card", li, ci: ci - 1 }) : go(journey ? { k: "voyage", li } : { k: "intro", li }))}>← Carte précédente</button>
        <div className="navr">{!ok && <span className="miss">{missing}</span>}
          <button className="btn fill" disabled={!ok} onClick={next}>{ci < n - 1 ? "Carte suivante →" : "Passer l'épreuve du port →"}</button></div>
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

function Quiz({ li, retry, save, setSave, go, journey, ex, R }: { li: number | "boss"; retry?: Q[]; save: Save; setSave: React.Dispatch<React.SetStateAction<Save>>; go: Go; journey: boolean; ex: boolean; R: number[] }) {
  const boss = li === "boss";
  const list = useMemo(() => shuffle(retry ?? (boss ? bossList(ex, R) : qFor(li as number, ex))).map((q) => ({ ...q, opts: shuffle(q.o.map((x, k) => ({ x, ok: k === q.a }))) })), []); // eslint-disable-line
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
        if (boss) { if (retry) return s; return { ...s, boss: Math.max(s.boss ?? 0, pct), xp: s.xp + (pass && !s.finished ? 100 : 0), finished: s.finished || pass, pos: pass ? undefined : s.pos }; }
        if (retry) return s;
        const prev = s.lv[li as number];
        const first = !prev && pass;
        return { ...s, xp: s.xp + (first ? 50 : 0), lv: pass ? { ...s.lv, [li as number]: { stars: Math.max(prev?.stars ?? 0, stars), best: Math.max(prev?.best ?? 0, pct) } } : s.lv };
      });
    }
  }, [finished]); // eslint-disable-line

  if (finished) {
    const L = typeof li === "number" ? li : -1;
    const k = R.indexOf(L), nextLi = R[k + 1], last = k === R.length - 1;
    return (
      <section className="stage result">
        {pass && <Confetti />}
        <span className="tag">{boss ? "Boss final" : retry ? "Révision des erreurs" : `Épreuve de l'escale ${k + 1}`}</span>
        <div className="score">{pct} %</div>
        {!retry && <Stars n={stars} size={34} />}
        <p className="lead">{retry ? `${score}/${n} corrigées. Repasse maintenant l'épreuve complète pour continuer.` : pass ? (boss ? "Boss vaincu. Tu maîtrises le cours." : !last ? `Épreuve réussie. Cap sur l'escale ${k + 2}.` : "Épreuve réussie. Cap sur le boss final.") : "Il faut 70 % pour repartir. Revois tes erreurs, puis retente l'épreuve."}</p>
        {wrong.length > 0 && <div className="rev"><h3>À revoir</h3>{wrong.map((q) => <p key={q.q}><b>{q.q}</b><br />Réponse : {q.o[q.a]}. {q.e}</p>)}</div>}
        <div className="row">
          {pass && !boss && !retry && !last && <button className="btn fill" onClick={() => go(journey ? { k: "voyage", li: nextLi } : { k: "intro", li: nextLi })}>{journey ? "Reprendre la mer →" : "Niveau suivant →"}</button>}
          {pass && !boss && last && !retry && <button className="btn fill" onClick={() => go(journey ? { k: "bossIntro" } : { k: "quiz", li: "boss" })}>Cap sur le boss final →</button>}
          {pass && boss && !retry && journey && <button className="btn fill" onClick={() => go({ k: "ending" })}>Recevoir mon diplôme →</button>}
          {pass && boss && !retry && !journey && <button className="btn fill" onClick={() => go({ k: "ending" })}>Voir mon diplôme</button>}
          {wrong.length > 0 && <button className={`btn ${pass ? "" : "fill"}`} onClick={() => go({ k: "quiz", li, retry: wrong })}>Refaire mes erreurs</button>}
          {(!pass || retry || (boss && !journey)) && <button className="btn" onClick={() => go({ k: "quiz", li })}>{retry ? "Repasser l'épreuve complète" : `Retenter ${boss ? "le boss" : "l'épreuve"}`}</button>}
          {!boss && <button className="btn" onClick={() => go({ k: "card", li: L, ci: 0 })}>Revoir le cours de l'escale</button>}
          {!journey && <button className="btn" onClick={() => go({ k: "map" })}>Carte libre</button>}
        </div>
      </section>
    );
  }
  const q = list[i];
  return (
    <section className="stage">
      <div className="shead"><span>{boss ? "Boss final" : `Épreuve du port · escale ${R.indexOf(li as number) + 1}`}</span><span className="nw">{i + 1} / {n}</span></div>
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
      <div className="snav">{!journey ? <button className="btn" onClick={() => go({ k: "map" })}>Quitter l'épreuve</button> : <span className="note">Réponds pour continuer le voyage</span>}<span className="note">{save.xp} XP</span></div>
    </section>
  );
}

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 40 }, (_, k) => ({ l: Math.random() * 100, d: Math.random() * 0.8, c: ["#e63a0e", "#120d0b", "#ffb703", "#0b7a3e"][k % 4], r: Math.random() * 360 })), []);
  return <div className="confetti" aria-hidden="true">{bits.map((b, k) => <i key={k} style={{ left: `${b.l}%`, animationDelay: `${b.d}s`, background: b.c, transform: `rotate(${b.r}deg)` }} />)}</div>;
}

// ---------- Salle des quiz : accès direct aux questions, avec rappel du cours après chaque réponse ----------
const IDS = QUESTIONS.map((_, i) => i);
const DRILL_N = 20;
function drillIds(k: string, save: Save): number[] {
  if (k === "core") return shuffle(IDS.filter((i) => QUESTIONS[i].core));
  if (k === "mix") return shuffle(IDS).slice(0, DRILL_N);
  if (k === "all") return shuffle(IDS);
  if (k === "errors") return shuffle(save.wrong ?? []);
  if (k === "ch14") return shuffle(IDS.filter((i) => inRoute(CH14)(QUESTIONS[i])));
  const li = +k.slice(1);
  return shuffle(IDS.filter((i) => LEVELS[li].q.includes(QUESTIONS[i].th)));
}
function drillName(k: string) {
  if (k === "core") return "Les questions du cœur";
  if (k === "mix") return `${DRILL_N} questions au hasard`;
  if (k === "all") return "Tout le cours";
  if (k === "errors") return "Mes erreurs";
  if (k === "ch14") return "Chapitres 1 et 4";
  return `Escale ${+k.slice(1) + 1} · ${LEVELS[+k.slice(1)].t}`;
}

function QuizRoom({ save, go }: { save: Save; go: Go }) {
  const nErr = save.wrong?.length ?? 0;
  const tiles: [string, string, string, number][] = [
    ["mix", `${DRILL_N} au hasard`, "Un mélange de tout le cours, ≈ 7 min", DRILL_N],
    ["core", "Le cœur du cours", "Les questions essentielles, ≈ 13 min", QUESTIONS.filter((q) => q.core).length],
    ["errors", "Mes erreurs", nErr ? "Les questions ratées, jusqu'à les réussir" : "Aucune erreur enregistrée pour l'instant", nErr],
    ["ch14", "Chapitres 1 et 4", "Seulement les questions des chapitres 1 et 4 (et du texte du test)", STATS.ch14.total],
    ["all", "Tout le cours", "Toutes les questions, ≈ 45 min", QUESTIONS.length],
  ];
  return (
    <>
      <section className="hero">
        <div><h1>Salle des quiz</h1><p>Va droit aux questions. Après chaque réponse : l'explication, puis le <b>rappel du cours</b> avec son schéma. Tes erreurs sont gardées pour les retravailler.</p></div>
        <div className="herostats"><div><span className="big w">{QUESTIONS.length}</span><span>questions</span></div><div><span className="big w">{nErr}</span><span>erreurs à revoir</span></div></div>
      </section>
      <div className="grid">{tiles.map(([k, t, d, n]) => (
        <button key={k} className={`tile ${k === "mix" ? "giga" : ""}`} disabled={!n} onClick={() => go({ k: "drill", key: k })}>
          <span className="n">{n}</span><b>{t}</b><span>{d}</span></button>))}</div>
      <h2 style={{ marginTop: 28 }}>Par thème</h2>
      <div className="grid">{LEVELS.map((l, i) => (
        <button key={i} className="tile" onClick={() => go({ k: "drill", key: `L${i}` })}>
          <span className="n">{i + 1}</span><b>{l.t}</b><span>{QUESTIONS.filter((q) => l.q.includes(q.th)).length} questions</span></button>))}</div>
    </>
  );
}

// Schéma placé dans le texte d'une carte (quand la carte n'a pas de schéma séparé).
const inlineSvg = (h: string) => h.match(/<svg[\s\S]*?<\/svg>/)?.[0] ?? "";

function Recall({ q }: { q: Q }) {
  if (!q.ref) return null;
  const c = LEVELS[q.ref.li][q.ref.set][q.ref.ci];
  if (!c) return null;
  const Widget = c.w ? WIDGETS[c.w] : null;
  return (
    <div className="recall">
      <span className="ctag">Rappel du cours · escale {q.ref.li + 1}</span>
      <h3>{c.t}</h3>
      {(c.v || inlineSvg(c.h)) && <div className="vis" dangerouslySetInnerHTML={{ __html: c.v || inlineSvg(c.h) }} />}
      {Widget && <div className="vis"><Widget /></div>}
      {c.m && <div className="memo">{c.m}</div>}
    </div>
  );
}

function Drill({ k, ids, save, setSave, go, back, backLabel }: { k: string; ids?: number[]; save: Save; setSave: React.Dispatch<React.SetStateAction<Save>>; go: Go; back: () => void; backLabel: string }) {
  const list = useMemo(() => (ids ? shuffle(ids) : drillIds(k, save)).map((id) => ({ id, ...QUESTIONS[id], opts: shuffle(QUESTIONS[id].o.map((x, j) => ({ x, ok: j === QUESTIONS[id].a }))) })), []); // eslint-disable-line
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const n = list.length;
  const answer = (j: number) => {
    const q = list[i], ok = q.opts[j].ok;
    setPick(j);
    if (ok) { setScore(score + 1); setCombo(combo + 1); }
    else { setCombo(0); setWrong([...wrong, q.id]); }
    setSave((s) => {
      const w = new Set(s.wrong ?? []);
      if (ok) w.delete(q.id); else w.add(q.id);
      return { ...s, xp: s.xp + (ok ? 10 : 0), wrong: [...w] };
    });
  };
  if (!n) return <section className="stage result"><p className="lead">Aucune question ici pour l'instant.</p><div className="row"><button className="btn fill" onClick={() => go({ k: "room" })}>Salle des quiz</button></div></section>;
  if (i >= n) {
    const pct = Math.round((score / n) * 100);
    return (
      <section className="stage result">
        {pct >= 70 && <Confetti />}
        <span className="tag">{drillName(k)}</span>
        <div className="score">{pct} %</div>
        <p className="lead">{score}/{n} bonnes réponses.{wrong.length ? " Tes erreurs sont gardées dans « Mes erreurs »." : ""}</p>
        {wrong.length > 0 && <div className="rev"><h3>À revoir</h3>{wrong.map((id) => <p key={id}><b>{QUESTIONS[id].q}</b><br />Réponse : {QUESTIONS[id].o[QUESTIONS[id].a]}. {QUESTIONS[id].e}</p>)}</div>}
        <div className="row">
          {wrong.length > 0 && <button className="btn fill" onClick={() => go({ k: "drill", key: k, ids: wrong })}>Refaire mes erreurs</button>}
          <button className={`btn ${wrong.length ? "" : "fill"}`} onClick={() => go({ k: "drill", key: k })}>Rejouer</button>
          <button className="btn" onClick={() => go({ k: "room" })}>Salle des quiz</button>
          <button className="btn" onClick={back}>{backLabel}</button>
        </div>
      </section>
    );
  }
  const q = list[i];
  return (
    <section className="stage">
      <div className="shead"><span>{drillName(k)}</span><span className="nw">{i + 1} / {n}</span></div>
      <div className="bar"><i style={{ width: `${(i / n) * 100}%` }} /></div>
      <div className="sbody">
        <div className="qmeta"><span className="tag">{q.th}</span><span>Score {score}</span>{combo >= 2 && <span className="combo">Série × {combo}</span>}</div>
        <p className="qq">{q.q}</p>
        <div className="opts">{q.opts.map((o, j) => (
          <button key={j} disabled={pick !== null} className={`opt ${pick !== null && o.ok ? "good" : ""} ${pick === j && !o.ok ? "bad" : ""}`} onClick={() => answer(j)}>{o.x}</button>))}</div>
        {pick !== null && <>
          <div className={`exp ${q.opts[pick].ok ? "ok" : ""}`}><b>{q.opts[pick].ok ? "Juste · +10 XP." : `Non. La bonne réponse : ${q.o[q.a]}.`}</b> {q.e}</div>
          <Recall q={q} />
          <div className="row"><button className="btn fill" onClick={() => { setPick(null); setI(i + 1); window.scrollTo(0, 0); }} autoFocus>{i + 1 < n ? "Question suivante" : "Voir le résultat"}</button></div>
        </>}
      </div>
      <div className="snav"><button className="btn" onClick={() => go({ k: "room" })}>Quitter</button><span className="note">{save.xp} XP</span></div>
    </section>
  );
}
