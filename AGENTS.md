# hyverr — site vitrine

Site statique **Astro** (TypeScript strict) pour hyverr, prestataire informatique de
proximité en Île-de-France. Le suivi est dans le projet Linear « Hyverr » (RUB-114 à
RUB-124) ; le contexte complet est dans le document « Site hyverr — contexte de reprise
pour Claude Code ».

## Développement

```
astro dev --background     # puis astro dev stop / status / logs
npm run check              # astro check (0 erreur attendu)
npm run build
```

## Où se trouve quoi

```
reference/          Maquettes HTML et textes produits en amont. Lecture seule :
                    c'est la source de vérité du design, on n'y touche pas.
src/styles/         tokens.css (couleurs, typo, grille) → base.css → components.css
src/components/     Header, Footer, FluidBackground, FloatingShapes, ContactForm
src/components/ui/  Boutons, eyebrow, cartes, étapes, tarifs, étiquettes, icônes
src/layouts/        BaseLayout (métadonnées, polices, header, pied de page)
src/scripts/        fluid.ts (shader WebGL), ui.ts (header, reveal, parallaxe, menu)
src/data/           site.ts (coordonnées), nav.ts (arborescence)
```

## Règles du projet

- **Direction artistique validée, ne pas réinventer.** Un seul accent (glacier), pas de
  dégradé coloré, pas de second accent, filets 1 px plutôt que des ombres, sections
  sombre/clair alternées. Tout est dans `src/styles/tokens.css`.
- **Ton rédactionnel** : « je », vouvoiement, phrases courtes, aucun jargon dans les
  titres, aucun point d'exclamation, majuscules seulement en début de phrase. Titres
  orientés résultat (« automatiser mes devis »), jamais outil (« n8n »).
- **Le CSS est global**, pas scopé par composant : le système repose sur des sélecteurs
  d'ancêtre (`.dark` / `.light`) et sur du contenu passé en `<slot />`, qui ne
  traversent pas les frontières de scope d'Astro.
- **Mouvement** : tout ce qui bouge doit s'arrêter sous `prefers-reduced-motion`, et le
  fond fluide doit garder son repli CSS quand WebGL est indisponible.
- **Espaces et balises inline** : Astro supprime l'espace quand un retour à la ligne
  touche une balise (`texte\n<code>` → `texte<code>`). Dans la prose, ne couper une
  ligne qu'entre deux mots.
- **Contenus inventés** : téléphone, SIREN, tarifs, années d'expérience, certifications
  et liste d'outils sont des hypothèses issues des maquettes, à valider (RUB-121). Les
  coordonnées sont centralisées dans `src/data/site.ts`.

## Documentation Astro

- [Routes et pages](https://docs.astro.build/en/guides/routing/)
- [Composants](https://docs.astro.build/en/basics/astro-components/)
- [Collections de contenu](https://docs.astro.build/en/guides/content-collections/)
