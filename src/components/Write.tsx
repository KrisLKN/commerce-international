import { useState } from "react";
import type { PracticeText, WriteQ } from "../data/writing";

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’`]/g, "'");

// Question à rédiger : l'élève écrit, puis compare avec les mots-clés et la réponse modèle.
export function WriteBox({ w, onDone, done, addXp }: { w: WriteQ; onDone: () => void; done?: boolean; addXp: (n: number) => void }) {
  const [txt, setTxt] = useState("");
  const [shown, setShown] = useState(false);
  const t = norm(txt);
  const found = w.kw.map(([, alts]) => alts.some((a) => t.includes(norm(a))));
  const n = found.filter(Boolean).length;
  return (
    <div className="write">
      <span className="ctag">À toi d'écrire</span>
      <p className="cq">{w.q}</p>
      <textarea value={txt} onChange={(e) => setTxt(e.target.value)} disabled={shown} rows={5} placeholder="Écris ta réponse comme sur ta copie, sans regarder le cours." />
      {!shown && <div className="row" style={{ marginTop: 10 }}>
        <button className="btn fill" disabled={txt.trim().length < 25} onClick={() => { setShown(true); addXp(n * 5); onDone(); }}>Corriger ma réponse</button>
        {txt.trim().length < 25 && <span className="miss">Écris au moins une vraie phrase pour pouvoir corriger.</span>}
        {done && <span className="note">Déjà validée : tu peux la refaire pour t'entraîner.</span>}
      </div>}
      {shown && <>
        <div className="kws"><b>Mots-clés du cours trouvés : {n}/{w.kw.length}</b>
          <ul>{w.kw.map(([label], i) => <li key={label} className={found[i] ? "ok" : "ko"}>{found[i] ? "✓" : "✗"} {label}</li>)}</ul></div>
        <div className="exp ok"><b>Réponse modèle.</b> {w.model}</div>
        <p className="note">La détection des mots-clés est automatique : relis la réponse modèle pour juger toi-même ce qui manque.</p>
        <div className="row"><button className="btn" onClick={() => { setTxt(""); setShown(false); }}>Recommencer cette question</button></div>
      </>}
    </div>
  );
}

// Texte inédit : le texte support puis toutes ses questions à rédiger.
export function TextPractice({ p, onAllDone, addXp }: { p: PracticeText; onAllDone?: () => void; addXp: (n: number) => void }) {
  const [ok, setOk] = useState<boolean[]>(p.qs.map(() => false));
  return (
    <div>
      <div className="doc"><span className="tag">Document · texte inventé pour l'entraînement</span><p>{p.text}</p></div>
      {p.qs.map((w, i) => (
        <WriteBox key={w.q} w={w} addXp={addXp} onDone={() => { const n = ok.slice(); n[i] = true; setOk(n); if (n.every(Boolean)) onAllDone?.(); }} />
      ))}
    </div>
  );
}
