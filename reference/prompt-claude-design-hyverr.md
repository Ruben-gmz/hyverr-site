# Prompt pour Claude Design — Système design hyverr

Crée le système design complet de **hyverr**, mon auto-entreprise de prestation informatique. Le site vitrine existe déjà en HTML (je te le joins) : le système doit en extraire les décisions, les formaliser, les compléter, et servir de référence pour le site, les factures, les devis, la signature mail et les cartes de visite.

## Contexte de la marque

- **Activité** : prestataire informatique de proximité pour les TPE, indépendants et petites structures sans service informatique interne. Trois promesses : être accompagné au quotidien (assistance, maintenance), travailler en sécurité (sauvegardes, protection), gagner du temps (automatisation, outils sur mesure, IA appliquée au concret).
- **Zone** : Seine-et-Marne et Est parisien, intervention à distance partout en France.
- **Positionnement** : un interlocuteur unique, joignable directement, qui explique sans jargon. Ce n'est pas une ESN, et le design ne doit jamais donner cette impression. Quatre piliers : proximité, réactivité, clarté, confidentialité.
- **Ce que le nom raconte** : hyverr évoque l'hiver (froid, calme, précision) et l'hybride (humain + IA, développement + infrastructure). La DA est froide, nette, sobre, avec une seule couleur d'accent lumineuse.
- **Ton** : première personne du singulier (« je »), vouvoiement, phrases courtes, langage courant, aucun point d'exclamation, aucun jargon technique dans les titres.

## Direction artistique à respecter (déjà validée, ne pas réinventer)

**Couleurs**
- Night `#12162B` (fond sombre principal)
- Night 2 `#181D38` (surfaces sur fond sombre)
- Line `#2B3252` et Line 2 `#3C4468` (filets sur fond sombre)
- Glacier `#8FD8E8` (accent unique : boutons principaux, mots-clés dans les titres, étiquettes)
- Glacier deep `#4FB3C9` (accent sur fond clair, liens, icônes)
- Glacier ink `#2F6F84` (liserés, veines du fond animé)
- Frost `#F4F6FA` (blanc cassé froid, texte sur sombre, cartes sur clair)
- Mist `#E3E7EF` et Mist 2 `#CBD2E0` (fond des sections claires, filets)
- Ink `#1B2038` et Ink 2 `#4A5270` (texte sur fond clair)
- On night `#AEB6CC` et On night 2 `#7C86A6` (texte secondaire sur fond sombre)

Un seul accent. Pas d'orange, pas de violet, pas de dégradés colorés. Les sections alternent sombre / clair.

**Typographie**
- Display : Manrope, graisses 700 et 800, interlettrage serré (-0,03 em), titres courts
- Texte : Instrument Sans, graisses 400 et 500, corps 17 px, interligne 1,65
- Utilitaire : JetBrains Mono, 12 à 14 px, majuscules espacées (+0,1 em) pour les étiquettes, les numéros de téléphone, les prix et les métadonnées

**Formes et surfaces**
- Boutons en pilule (rayon complet), cartes à 16–20 px de rayon, champs à 10 px
- Filets fins (1 px) plutôt que des ombres ; les seules ombres sont celles des objets 3D
- Aucune image de cadenas, de code, de datacenter ou de personnes génériques en costume : photos réelles uniquement

**Signature visuelle**
- Un fond fluide animé (shader de bruit, bleu nuit vers bleu profond, crêtes en glacier) sur le hero et le pied de page
- Deux objets 3D blancs givrés, une sphère et un anneau, flottants, en parallaxe légère
- Un logo en wordmark : « hyverr » en Manrope 800, minuscules, le double « rr » en glacier

**Mouvement**
- Lent et ambiant : apparitions en montée au défilement, header qui devient vitré après 40 px de scroll, flèche des boutons qui glisse au survol
- Tout doit se désactiver avec `prefers-reduced-motion`

## Ce que je veux obtenir

1. **Fondations** : tokens de couleur (nommés comme ci-dessus, avec rôles sémantiques : fond, surface, texte, accent, filet, état), échelle typographique complète (H1 à petit texte, mobile et desktop), échelle d'espacement, rayons, épaisseurs de filets, grille (largeur max 1160 px, gouttières 32 px desktop / 22 px mobile).
2. **Composants**, chacun avec ses variantes et ses états (repos, survol, focus, actif, désactivé) sur fond sombre et sur fond clair :
   - Boutons (primaire glacier, fantôme, encre) avec et sans flèche
   - Liens et navigation, header transparent et header vitré
   - Étiquette « eyebrow » avec trait
   - Carte de service (bloc à colonnes séparées par des filets)
   - Liste d'étapes à filets
   - Carte de tarif, avec variante mise en avant
   - Pastilles d'information avec icône
   - Formulaire : champ, zone de texte, bouton d'envoi, message d'aide, erreur
   - Bandeau de preuves (trois affirmations avec icônes)
   - Pied de page
3. **Iconographie** : style trait fin (1,6 à 1,8 px), 24 px, monochrome, jeu de 12 icônes utiles pour le site (interlocuteur, horloge, devis, outil, bouclier, éclair, cadenas, localisation, écran, téléphone, mail, flèche).
4. **Logo** : le wordmark, ses versions sur sombre et sur clair, le favicon (« hy. » ou « rr »), les zones de protection et les tailles minimales.
5. **Déclinaisons print et documents** : gabarit de facture et de devis (logo, tableau clair, mentions légales, TVA non applicable art. 293 B si applicable), signature mail, carte de visite recto-verso. Même palette, Manrope et Instrument Sans, JetBrains Mono pour les montants et les numéros.
6. **Règles d'usage** : quand utiliser le fond sombre ou clair, comment placer l'accent (une seule zone d'accent par écran), comment écrire (voix, vouvoiement, pas de jargon, majuscules uniquement en début de phrase), et ce qu'il ne faut jamais faire (dégradés colorés, second accent, images génériques, animations rapides, majuscules sur les titres).
7. **Accessibilité** : contrastes vérifiés pour chaque combinaison texte/fond, focus visible en glacier, tailles minimales de texte et de cibles tactiles.

Présente le tout sous forme de pages navigables (fondations, composants, logo, documents, règles), avec des exemples rendus sur fond sombre et sur fond clair. Là où je n'ai pas tranché, fais un choix cohérent avec la DA et indique-le clairement plutôt que de me poser la question.
