import { useState } from "react";

const fr = (n: number, d = 2) => n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });

function Bar({ label, value, max, dark, right }: { label: string; value: number; max: number; dark?: boolean; right: string }) {
  return (
    <div className="hb">
      <span>{label}</span>
      <div><i className={dark ? "k" : ""} style={{ width: `${Math.max(0, Math.min(100, (value / max) * 100))}%` }} /></div>
      <b>{right}</b>
    </div>
  );
}

function Ricardo() {
  const [v, setV] = useState({ a1: 80, a2: 90, b1: 120, b2: 100 });
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: Math.max(1, +e.target.value || 1) });
  const rv = v.a1 / v.b1, rd = v.a2 / v.b2;
  const abs = (a: number, b: number) => (a < b ? "Portugal" : a > b ? "Angleterre" : "égalité");
  const spe = rv < rd ? ["le vin", "le drap"] : rv > rd ? ["le drap", "le vin"] : null;
  return (
    <div className="wd">
      <b>Heures de travail pour produire une unité</b>
      <div className="g2">
        <label>Portugal · vin<input type="number" value={v.a1} onChange={set("a1")} /></label>
        <label>Portugal · drap<input type="number" value={v.a2} onChange={set("a2")} /></label>
        <label>Angleterre · vin<input type="number" value={v.b1} onChange={set("b1")} /></label>
        <label>Angleterre · drap<input type="number" value={v.b2} onChange={set("b2")} /></label>
      </div>
      <Bar label="Vin : P / A" value={rv} max={1.7} right={fr(rv)} />
      <Bar label="Drap : P / A" value={rd} max={1.7} dark right={fr(rd)} />
      <div className="out">
        Avantage absolu : vin → {abs(v.a1, v.b1)}, drap → {abs(v.a2, v.b2)}.<br />
        {spe ? <>Avantage comparatif : le Portugal se spécialise dans <b>{spe[0]}</b> (rapport le plus faible), l'Angleterre dans <b>{spe[1]}</b>.</> : "Rapports égaux : aucun intérêt à se spécialiser."}
      </div>
      <p className="note">Exemple historique de Ricardo (hors cours). Modifie les heures pour voir la spécialisation changer.</p>
    </div>
  );
}

function Scale() {
  const [q, setQ] = useState(2000);
  const cf = 100000 / q;
  return (
    <div className="wd">
      <label>Quantité produite : <b>{q.toLocaleString("fr-FR")}</b> unités
        <input type="range" min={1000} max={50000} step={1000} value={q} onChange={(e) => setQ(+e.target.value)} />
      </label>
      <div className="g2"><div><span>Coût par unité</span><div className="big">{fr(cf + 20, 1)} €</div></div>
        <div><Bar label="Coûts fixes / unité" value={cf} max={100} right={`${fr(cf, 1)} €`} /><Bar label="Coût variable" value={20} max={100} dark right="20 €" /></div></div>
      <p className="note">Chiffres d'illustration : 100 000 € de coûts fixes (usine, recherche) + 20 € par unité.</p>
    </div>
  );
}

function Tarif() {
  const [mode, setMode] = useState<"D" | "Q">("D");
  const [dd, setDd] = useState(30);
  const [adapt, setAdapt] = useState(false);
  const [dem, setDem] = useState(18000);
  const base = adapt ? 80 : 100, p = base * (1 + dd / 100), e = Math.min(dem, 10000);
  return (
    <div className="wd">
      <div className="tog"><button className={`btn ${mode === "D" ? "on" : ""}`} onClick={() => setMode("D")}>Droit de douane</button><button className={`btn ${mode === "Q" ? "on" : ""}`} onClick={() => setMode("Q")}>Quota</button></div>
      {mode === "D" ? <>
        <label>Droit de douane : <b>{dd} %</b><input type="range" min={0} max={60} value={dd} onChange={(x) => setDd(+x.target.value)} /></label>
        <Bar label="Toyota importée" value={p} max={160} right={fr(p, 0)} />
        <Bar label="Voiture nationale" value={110} max={160} dark right="110" />
        <button className="btn" onClick={() => setAdapt(!adapt)}>{adapt ? "Annuler l'adaptation" : "Toyota s'adapte : baisse ses prix à 80"}</button>
        <div className="out">{p < 110 ? "L'importée reste moins chère : les voitures entrent quand même." : "L'importée devient plus chère : la voiture nationale redevient compétitive."} L'État encaisse {fr(base * dd / 100, 0)} par voiture.</div>
      </> : <>
        <label>Voitures que Toyota voudrait vendre : <b>{dem.toLocaleString("fr-FR")}</b><input type="range" min={2000} max={30000} step={1000} value={dem} onChange={(x) => setDem(+x.target.value)} /></label>
        <Bar label="Entrent" value={e} max={30000} right={e.toLocaleString("fr-FR")} />
        <Bar label="Bloquées" value={dem - e} max={30000} dark right={(dem - e).toLocaleString("fr-FR")} />
        <div className="out">Quota de 10 000 : quel que soit le prix de Toyota, pas une voiture de plus. « Clair et net ».</div>
      </>}
      <p className="note">Chiffres d'illustration : voiture importée à 100, voiture nationale à 110.</p>
    </div>
  );
}

function Change() {
  const [x, setX] = useState(1.11);
  return (
    <div className="wd">
      <label>EUR/USD : 1 € = <b>{fr(x)} $</b><input type="range" min={0.85} max={1.6} step={0.01} value={x} onChange={(e) => setX(+e.target.value)} /></label>
      <div className="g2">
        <div><span>Inverse : 1 $ =</span><div className="big">{fr(1 / x)} €</div></div>
        <div><span>Produit français à 100 €, pour un Américain</span><div className="big">{fr(100 * x)} $</div></div>
        <div><span>Produit américain à 100 $, pour un Français</span><div className="big">{fr(100 / x)} €</div></div>
      </div>
      <div className="out">{x > 1.11 ? <>Par rapport à 1,11, l'euro s'est <b>apprécié</b> : nos exportations coûtent plus cher aux Américains, leurs produits nous coûtent moins.</> : x < 1.11 ? <>Par rapport à 1,11, l'euro s'est <b>déprécié</b> : nos exportations coûtent moins cher aux Américains, leurs produits nous coûtent plus.</> : "Point de départ de la fiche Banque de France : 1 € = 1,11 $."}</div>
    </div>
  );
}

const EFF = [["Exportations", "Favorisées", "Pénalisées"], ["Importations", "Pénalisées", "Favorisées"], ["Prix des produits importés", "Augmente (inflation)", "Baisse"], ["Coût de la dette en devises", "Augmente", "Baisse"], ["Touristes étrangers", "Plus nombreux", "Moins nombreux"], ["Investir chez nous, pour un étranger", "Moins coûteux", "Plus coûteux"], ["Investir à l'étranger", "Plus coûteux", "Moins coûteux"], ["Voyages à l'étranger des touristes nationaux", "Plus chers", "Moins chers"]];
function Effets() {
  const [k, setK] = useState(1);
  return (
    <div className="wd">
      <div className="tog"><button className={`btn ${k === 1 ? "on" : ""}`} onClick={() => setK(1)}>Dépréciation ↓</button><button className={`btn ${k === 2 ? "on" : ""}`} onClick={() => setK(2)}>Appréciation ↑</button></div>
      {EFF.map((r) => <div className="eff" key={r[0]}><span>{r[0]}</span><b>{r[k]}</b></div>)}
    </div>
  );
}

function Couv() {
  const P = [[320465, 318743], [88474, 67703]];
  const [k, setK] = useState(0);
  const [x, setX] = useState(P[0][0]);
  const [m, setM] = useState(P[0][1]);
  const pick = (i: number) => { setK(i); setX(P[i][0]); setM(P[i][1]); };
  const t = (x / (m || 1)) * 100;
  return (
    <div className="wd">
      <div className="tog"><button className={`btn ${k === 0 ? "on" : ""}`} onClick={() => pick(0)}>Biens 2000</button><button className={`btn ${k === 1 ? "on" : ""}`} onClick={() => pick(1)}>Services 2000</button></div>
      <div className="g2"><label>Exportations (crédit)<input type="number" value={x} onChange={(e) => setX(+e.target.value)} /></label><label>Importations (débit)<input type="number" value={m} onChange={(e) => setM(+e.target.value)} /></label></div>
      <div className="g2"><div><span>Taux de couverture</span><div className="big">{fr(t, 1)} %</div></div><div><span>Solde (crédit − débit)</span><div className="big">{(x - m).toLocaleString("fr-FR")}</div></div></div>
      <div className="out">{t > 100 ? "Plus de 100 % : on exporte plus qu'on importe." : t < 100 ? "Moins de 100 % : on importe plus qu'on exporte." : "Exactement 100 % : équilibre."}</div>
      <p className="note">Valeurs du tableau de ton chapitre 3 (balance des paiements de la France, 2000).</p>
    </div>
  );
}

export const WIDGETS: Record<string, () => JSX.Element> = { ricardo: Ricardo, scale: Scale, tarif: Tarif, change: Change, effets: Effets, couv: Couv };
