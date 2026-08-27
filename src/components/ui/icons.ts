/**
 * Jeu d'icônes du site : trait fin, 24 px, monochrome, sans remplissage.
 * Les tracés viennent des maquettes ; la taille, la couleur et l'épaisseur
 * sont réglées par le contexte CSS (bouton, carte, pastille, bandeau).
 */
export const icons = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  devis: '<path d="M6 3h9l5 5v13H6z"/><path d="M14 3v6h6M9 13h6M9 17h6"/>',
  outil: '<path d="M14.7 6.3a4 4 0 0 0 5 5L13 18l-3-3 6.7-8.7zM4 20l4-4"/>',
  bouclier: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  eclair: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  cadenas: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  localisation:
    '<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  ecran: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8"/>',
  telephone:
    '<path d="M6 3h4l2 5-2.5 1.5a12 12 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.2 2 2 0 0 1 6 3z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 8 9 6 9-6"/>',
} as const;

export type IconName = keyof typeof icons;
