# Le jeu du commerce international

Jeu de révision du cours de commerce international (BUT3 Science des données) : 8 niveaux verrouillés, des cartes illustrées à valider, des simulateurs, des mini-jeux, un quiz par niveau (70 % pour débloquer la suite) et un boss final de 92 questions.

Site : https://krislkn.github.io/commerce-international/

## Lancer en local

```bash
npm install
npm run dev
```

## Publication

Chaque push sur `main` construit le site (Vite + React + TypeScript) et le publie sur GitHub Pages via `.github/workflows/deploy.yml`.

## Où modifier le contenu

- `src/data/levels.json` : les cartes du cours (titre, schéma SVG, texte, aide-mémoire).
- `src/data/extra.ts` : questions de validation des cartes, exemples, mini-jeux, noms des niveaux et rangs.
- `src/data/questions.json` : la banque de questions des quiz.
- `src/components/Widgets.tsx` : les simulateurs (Ricardo, économies d'échelle, droit de douane / quota, taux de change, taux de couverture).
