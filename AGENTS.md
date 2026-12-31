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
src/layouts/        BaseLayout, PrestationLayout (les huit blocs)
src/content.config.ts   Schéma de la collection `prestations`
src/content/prestations/   Une prestation = un fichier Markdown, tout en frontmatter
src/scripts/        fluid.ts (shader WebGL), ui.ts (header, reveal, parallaxe, menu)
src/data/           site.ts (coordonnées), nav.ts (arborescence)
```

## Ajouter une prestation

Créer `src/content/prestations/<slug>.md` : le schéma de `src/content.config.ts`
impose les huit blocs, donc rien ne peut être oublié en silence. Puis brancher la
route (`src/pages/projets/[slug].astro` pour l'étage projet). Le gabarit ne décide
de rien, il met en forme : tout le contenu vient du frontmatter.

## Règles du projet

- **Direction artistique « électrique » (déc. 2026)** : fond noir `#010101`, bleu électrique
  `#2C4CFD` (+ `#84A8FF` en accent clair), Inter Tight et Geist Mono, grille de filets 1 px,
  particules et faux tableaux de bord animés. Styles dans `src/styles/site.css`, gabarit
  `src/layouts/SiteLayout.astro`. Maquette de référence : https://claude.ai/artifact/UarL1sG4ibB2JtPso9uYzX.
  L'ancienne DA Night/Glacier (`BaseLayout`, `tokens.css`, `components.css`) ne sert plus qu'à
  la page `assistance-maintenance`, à migrer.
- **Logo** : croix et « hyverr » en Syne 700, à toutes les tailles, via `src/components/site/Logo.astro`. Blanc,
  animé en boucle de 10 s : la croix roule et efface le nom, puis un reflet arc-en-ciel le traverse.
- **Éléments communs** : ce qui apparaît sur toutes les pages (en-tête, pied de page, logo, traits animés derrière le grand
  « hyverr ») vit dans `src/components/site/` et `src/scripts/commun.js`. Ne jamais le mettre dans un script de l'accueil.
- **Boutons** : `.btn`, angles droits, flèche dans sa case, texte sans capitales. `.btn.p` (action principale) a la
  case bleue et un contour où circule le reflet arc-en-ciel du logo.
- **Hébergement o2switch** (pas Netlify) : le formulaire poste vers `public/contact.php`.
  Déploiement décrit dans `DEPLOIEMENT.md`.
- **Rappel en ligne** : page `/rappel/`, créneaux et e-mails dans `public/rappel.php`. Horaires, préavis et congés se
  règlent en tête de ce fichier. Les réservations sont dans `rappel-data/`, hors du dossier public.
- **Ton rédactionnel** : registre professionnel, « je », vouvoiement, phrases courtes, aucun jargon dans les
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
