# MarketOce

Dépôt de prototypage pour une application mobile de courses. Les écrans sous [`src/pages/`](src/pages/) explorent les marchés, la liste de courses, les plats et la programmation. Le point d’entrée natif à la racine affiche encore l’écran de démarrage standard de React Native : ces écrans ne sont pas présentés comme une application mobile intégrée ou publiée.

## Démarrer le projet natif

Installer Node.js, npm et l’[environnement React Native](https://reactnative.dev/docs/set-up-your-environment) correspondant à la plateforme choisie.

```bash
npm install
npm start
```

Dans un autre terminal, `npm run android` lance la cible Android. Le manifeste déclare aussi `npm run ios`, qui nécessite un environnement Apple, et `npm test`. Pour comprendre la séparation actuelle, comparer [`App.tsx`](App.tsx) à la racine et le dossier [`src/`](src/).
