# Le jeu du commerce international

Jeu de révision du cours de commerce international (BUT3 Science des données) : 9 escales à suivre dans l'ordre, des cartes illustrées à valider, des simulateurs, des mini-jeux, un quiz par niveau (70 % pour débloquer la suite) et un boss final de 133 questions.

Trois entrées dès l'accueil : une **salle des quiz** (accès direct aux questions, par thème, au hasard ou sur ses erreurs, avec le rappel du cours en schéma après chaque réponse), et deux parcours : **express** (≈ 1 h, 24 cartes visuelles, 38 questions du cœur + boss de 25) et **complète** (≈ 4 h 30, 72 cartes, 133 questions). Durées estimées.

Site : https://krislkn.github.io/commerce-international/

## Lancer en local

```bash
npm install
npm run dev
```

## Publication

Chaque push sur `main` construit le site (Vite + React + TypeScript) et le publie sur GitHub Pages via `.github/workflows/deploy.yml`.

## Où modifier le contenu

- `src/data/course.json` : tout le cours, escale par escale. `cards` = version complète, `express` = version express (cartes visuelles).
- `src/data/questions.json` : la banque de questions (thème = escale ; `core: true` = question de la version express).
- `src/data/extra.ts` : les mini-jeux et les rangs.
- `src/data/writing.ts` : les textes inédits d'entraînement.
- `src/components/Widgets.tsx` : les simulateurs (Ricardo, économies d'échelle, droit de douane / quota, taux de change, effets du change, taux de couverture).
