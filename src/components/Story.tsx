import { useMemo, useState } from "react";
import course from "../data/course.json";

// Positions des 9 escales (8 niveaux + boss) sur la carte du voyage.
// Une escale par niveau du cours, plus le boss : positions réparties en zigzag sur la carte.
const NP = course.length + 1;
const PORTS: [number, number][] = Array.from({ length: NP }, (_, i) => [Math.round(55 + (i * 840) / (NP - 1)), i % 2 ? 100 : 215]);
const LEN = (() => { const c = [0]; for (let i = 1; i < PORTS.length; i++) c.push(c[i - 1] + Math.hypot(PORTS[i][0] - PORTS[i - 1][0], PORTS[i][1] - PORTS[i - 1][1])); return c; })();
const ROUTE = "M" + PORTS.map((p) => p.join(" ")).join(" L");

const SHIP = `<g><path d="M-24 2 L24 2 L16 16 L-16 16 Z" fill="#1d1411"/><rect x="-2" y="-30" width="4" height="32" fill="#1d1411"/><path d="M2 -28 L22 -4 L2 -4 Z" fill="#e63a0e"/><path d="M-2 -24 L-18 -4 L-2 -4 Z" fill="#fff" stroke="#1d1411" stroke-width="1.5"/><rect x="-12" y="-2" width="8" height="5" fill="#ffb703"/><rect x="2" y="-2" width="8" height="5" fill="#0b7a3e"/></g>`;

// Carte du voyage : le navire va de l'escale « from » à l'escale « to ».
export function voyageSvg(from: number, to: number) {
  const a = (LEN[Math.max(0, from)] / LEN[LEN.length - 1]).toFixed(4), b = (LEN[to] / LEN[LEN.length - 1]).toFixed(4);
  const ports = PORTS.map(([x, y], i) => {
    const boss = i === PORTS.length - 1, past = i < to, cur = i === to;
    const fill = cur ? "#e63a0e" : past ? "#1d1411" : "#ffffff";
    const tc = cur || past ? "#ffffff" : "#5f5753";
    return `<circle cx="${x}" cy="${y}" r="${cur ? 28 : 23}" fill="${fill}" stroke="${boss ? "#ffb703" : "#1d1411"}" stroke-width="3"/><text x="${x}" y="${y + 8}" text-anchor="middle" style="fill:${tc};font-weight:800;font-size:22px">${boss ? "★" : i + 1}</text>`;
  }).join("");
  return `<svg viewBox="0 0 950 300" role="img" aria-label="Carte du voyage"><rect width="950" height="300" rx="14" fill="#d9eef5"/>
  <path d="M0 40 Q120 20 240 40 T480 40 T720 40 T950 40" fill="none" stroke="#bfe0ea" stroke-width="3"/><path d="M0 270 Q120 250 240 270 T480 270 T720 270 T950 270" fill="none" stroke="#bfe0ea" stroke-width="3"/>
  <path id="route" d="${ROUTE}" fill="none" stroke="#1d1411" stroke-width="3" stroke-dasharray="8 8" opacity=".45"/>${ports}
  <g><g transform="scale(1.5)">${SHIP}</g><animateMotion dur="2.6s" fill="freeze" keyPoints="${a};${b}" keyTimes="0;1" calcMode="linear" path="${ROUTE}"/></g></svg>`;
}

const welcomeSvg = (n: number) => `<svg viewBox="0 0 440 300" role="img" aria-label="Un cargo entre deux continents"><rect width="440" height="300" rx="16" fill="#d9eef5"/>
<circle cx="360" cy="64" r="34" fill="#ffb703"/><path d="M0 200 Q110 180 220 200 T440 200 V300 H0Z" fill="#9fd3e3"/><path d="M0 230 Q110 212 220 230 T440 230 V300 H0Z" fill="#7cc0d6"/>
<path d="M0 200 L0 130 Q40 110 70 140 L90 200Z" fill="#0b7a3e"/><path d="M440 200 L440 120 Q400 104 372 136 L350 200Z" fill="#0b7a3e"/>
<g transform="translate(220 196)"><path d="M-110 0 L110 0 L92 34 L-92 34Z" fill="#1d1411"/><rect x="-96" y="-28" width="36" height="28" fill="#e63a0e"/><rect x="-56" y="-28" width="36" height="28" fill="#ffb703"/><rect x="-16" y="-28" width="36" height="28" fill="#0b7a3e"/><rect x="24" y="-28" width="36" height="28" fill="#e63a0e"/><rect x="-76" y="-54" width="36" height="26" fill="#0b7a3e"/><rect x="-36" y="-54" width="36" height="26" fill="#e63a0e"/><rect x="66" y="-46" width="30" height="46" fill="#fff" stroke="#1d1411" stroke-width="3"/><rect x="74" y="-38" width="14" height="10" fill="#d9eef5"/><rect x="72" y="-64" width="10" height="18" fill="#1d1411"/></g>
<text x="24" y="44" style="fill:#1d1411;font-weight:800;font-size:22px">${n} escales</text><text x="24" y="68" style="fill:#1d1411;font-size:15px">1 boss final</text></svg>`;

const bossSvg = `<svg viewBox="0 0 440 260" role="img" aria-label="Le boss final"><rect width="440" height="260" rx="16" fill="#1d1411"/>
<circle cx="220" cy="120" r="80" fill="#e63a0e"/><circle cx="220" cy="120" r="56" fill="#1d1411"/><path d="M220 72 l13 28 30 3 -23 20 7 30 -27 -16 -27 16 7 -30 -23 -20 30 -3z" fill="#ffb703"/>
<text x="220" y="232" text-anchor="middle" style="fill:#fff;font-weight:800;font-size:22px">Toutes les questions du cours</text></svg>`;

type Mode = "express" | "complet";

export function Welcome({ levels, nq, onStart, onQuiz }: { levels: number; nq: number; onStart: (name: string, mode: Mode) => void; onQuiz: (name: string) => void }) {
  const [name, setName] = useState("");
  const start = (mode: Mode) => onStart(name.trim() || "Matelot", mode);
  return (
    <section className="stage scene">
      <div className="vis" dangerouslySetInnerHTML={{ __html: welcomeSvg(levels) }} />
      <span className="tag">Bienvenue à bord</span>
      <h1>Le voyage du commerce international</h1>
      <p className="lead">{levels} escales dans l'ordre, une épreuve à chaque port (70 % pour repartir), puis le boss final.</p>
      <label className="namef">Ton prénom de capitaine<input id="cap-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Kris" maxLength={24} /></label>
      <h3>Choisis ta version</h3>
      <div className="modes">
        <button className="mode ex" type="button" onClick={() => start("express")}>
          <span className="mt">Express</span><span className="md">≈ 1 h</span>
          <span>L'essentiel en schémas : 24 cartes visuelles, épreuves de 4-5 questions, boss de 25 questions.</span>
          <b>Embarquer en express →</b>
        </button>
        <button className="mode" type="button" onClick={() => start("complet")}>
          <span className="mt">Complète</span><span className="md">≈ 4 h 30</span>
          <span>Toutes les notions des PDF : 72 cartes, rédactions, texte inédit, boss de 133 questions.</span>
          <b>Embarquer en version complète →</b>
        </button>
        <button className="mode qz" type="button" onClick={() => onQuiz(name.trim() || "Matelot")}>
          <span className="mt">Quiz direct</span><span className="md">à la carte</span>
          <span>Droit aux questions ({nq}) : par thème, au hasard, ou tes erreurs. Chaque réponse est suivie du rappel du cours en schéma.</span>
          <b>Aller à la salle des quiz →</b>
        </button>
      </div>
      <p className="note">Durées estimées, pas mesurées. Tu pourras changer de version en cours de route, et la salle des quiz reste accessible à tout moment (bouton « Quiz » en haut).</p>
    </section>
  );
}

export function Resume({ name, label, mode, onGo, onSwitch, onQuiz }: { name: string; label: string; mode: Mode; onGo: () => void; onSwitch: () => void; onQuiz: () => void }) {
  return (
    <section className="stage scene">
      <span className="tag">Bon retour à bord</span>
      <h1>Content de te revoir, {name}.</h1>
      <p className="lead">Version <b>{mode === "express" ? "express (≈ 1 h)" : "complète (≈ 4 h 30)"}</b>. Tu reprends à : <b>{label}</b>.</p>
      <div className="row">
        <button className="btn fill big-btn" onClick={onGo}>Reprendre le voyage →</button>
        <button className="btn" onClick={onQuiz}>Salle des quiz</button>
        <button className="btn" onClick={onSwitch}>{mode === "express" ? "Passer en version complète" : "Passer en version express (≈ 1 h)"}</button>
      </div>
      <p className="note">Changer de version garde tes escales réussies et te place au début de l'escale en cours.</p>
    </section>
  );
}

export function Voyage({ li, n, name, title, sub, cards, quizN, express, onGo }: { li: number; n: number; name: string; title: string; sub: string; cards: string[]; quizN: number; express?: boolean; onGo: () => void }) {
  const svg = useMemo(() => voyageSvg(li - 1, li), [li]);
  return (
    <section className="stage scene">
      <div className="vis sea" dangerouslySetInnerHTML={{ __html: svg }} />
      <span className="tag">Escale {li + 1} sur {n} · {name}{express ? " · express" : ""}</span>
      <h1>{title}</h1>
      {!express && <p className="lead">{sub}</p>}
      <h3>Au programme de ce port</h3>
      <ol className="mission">{cards.map((c) => <li key={c}>{c}</li>)}<li><b>Épreuve du port : {quizN} questions, 70 % pour repartir</b></li></ol>
      <div className="row"><button className="btn fill big-btn" onClick={onGo}>Débarquer →</button></div>
    </section>
  );
}

export function BossIntro({ n, levels, onGo }: { n: number; levels: number; onGo: () => void }) {
  return (
    <section className="stage scene">
      <div className="vis sea" dangerouslySetInnerHTML={{ __html: voyageSvg(levels - 1, levels) }} />
      <div className="vis dark" dangerouslySetInnerHTML={{ __html: bossSvg }} />
      <span className="tag">Dernière escale</span>
      <h1>Le boss final</h1>
      <p className="lead">{n} questions mélangées sur tout le cours. Il faut 70 % pour le vaincre et obtenir ton diplôme de Maître du commerce.</p>
      <div className="row"><button className="btn fill big-btn" onClick={onGo}>Affronter le boss →</button></div>
    </section>
  );
}

export function Ending({ name, pct, xp, mode, onMap }: { name: string; pct: number; xp: number; mode: Mode; onMap: () => void }) {
  return (
    <section className="stage scene">
      <div className="diploma">
        <span>Diplôme</span>
        <h1>Maître du commerce international</h1>
        <p>décerné à</p>
        <b className="dname">{name}</b>
        <p>{mode === "express" ? "Version express · " : ""}Boss final réussi à <b>{pct} %</b> · {xp} XP</p>
      </div>
      <p className="lead">Le voyage est terminé. Tout le cours est maintenant libre d'accès{mode === "express" ? ", y compris le détail de la version complète" : ""} : revois une escale, refais une épreuve ou retente le boss.</p>
      <div className="row"><button className="btn fill big-btn" onClick={onMap}>Ouvrir la carte libre →</button></div>
    </section>
  );
}
