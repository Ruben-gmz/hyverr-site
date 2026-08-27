/**
 * Arborescence du site (document projet, § 2).
 * Certaines pages n'existent pas encore : elles arrivent avec RUB-117 à RUB-120.
 */

export type NavLink = { label: string; href: string };
export type NavItem = NavLink & { children?: NavLink[] };

export const projets: NavLink[] = [
  { label: 'Automatisation', href: '/projets/automatisation/' },
  { label: 'Outils internes et développement', href: '/projets/outils-internes-developpement/' },
  { label: 'Migration et infrastructure', href: '/projets/migration-infrastructure/' },
];

export const mainNav: NavItem[] = [
  { label: 'Projets sur mesure', href: '/projets/', children: projets },
  { label: 'Assistance et maintenance', href: '/assistance-maintenance/' },
  { label: 'Comment ça se passe', href: '/methode/' },
  { label: 'Réalisations', href: '/realisations/' },
  { label: 'Qui je suis', href: '/a-propos/' },
  { label: 'Contact', href: '/contact/' },
];

export const departements: NavLink[] = [
  { label: 'Seine-et-Marne (77)', href: '/informatique-entreprise/seine-et-marne/' },
  { label: 'Val-de-Marne (94)', href: '/informatique-entreprise/val-de-marne/' },
  { label: 'Seine-Saint-Denis (93)', href: '/informatique-entreprise/seine-saint-denis/' },
  { label: 'Paris (75)', href: '/informatique-entreprise/paris/' },
];

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: 'Prestations',
    links: [
      ...projets,
      { label: 'Assistance et maintenance', href: '/assistance-maintenance/' },
      { label: 'Tarifs', href: '/tarifs/' },
    ],
  },
  { title: "Zones d'intervention", links: departements },
  {
    title: 'Ressources et réalisations',
    links: [
      { label: 'Réalisations', href: '/realisations/' },
      { label: 'Guides', href: '/ressources/' },
      { label: 'Questions fréquentes', href: '/faq/' },
      { label: 'Comment ça se passe', href: '/methode/' },
    ],
  },
  {
    title: 'Contact et légal',
    links: [
      { label: 'Me contacter', href: '/contact/' },
      { label: 'Qui je suis', href: '/a-propos/' },
      { label: 'Mentions légales', href: '/mentions-legales/' },
      { label: 'Confidentialité', href: '/confidentialite/' },
    ],
  },
];
