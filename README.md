[![CI](https://github.com/philipperackette/galois-quotient-racines/actions/workflows/ci.yml/badge.svg)](https://github.com/philipperackette/galois-quotient-racines/actions/workflows/ci.yml)

# Fabriquer une racine par quotient

Construction explicite d'une racine d'un polynôme irréductible dans ℚ[X]/(P) et calcul de formes normales.

**En ligne :** https://philipperackette.github.io/galois-quotient-racines/

## Vérifications automatiques

À chaque push et pull request, GitHub Actions lance ESLint et HTMLHint, puis des tests Playwright dans Chromium, sur écran d'ordinateur et de téléphone. Ils vérifient que chaque page s'ouvre sans erreur JavaScript ni défilement horizontal. Tests propres à ce site : la lecture des expressions et la forme normale, vérifiée numériquement en une racine complexe de P.

Le site lui-même n'a aucune dépendance : `package.json` ne sert qu'à ces vérifications.

```bash
npm ci
npm run lint
npx playwright install chromium
npm test
```
