/**
 * Informations d'entreprise, centralisées ici pour n'avoir qu'un seul endroit
 * à corriger. Les valeurs marquées « à confirmer » viennent des maquettes et
 * sont à valider avant mise en ligne (RUB-121).
 */
export const site = {
  name: 'hyverr',
  url: 'https://hyverr.fr',
  locale: 'fr_FR',
  baseline: 'Prestataire informatique de proximité, Seine-et-Marne et Est parisien',

  /** À confirmer — numéro de démonstration issu des maquettes. */
  phone: '01 23 45 67 89',
  phoneHref: 'tel:+33123456789',
  email: 'contact@hyverr.fr',

  /** À confirmer — SIREN de démonstration issu des maquettes. */
  siren: '107 541 039',

  zone: 'Seine-et-Marne · Est parisien',

  /** Zones desservies, reprises dans les données structurées. */
  areaServed: ['Île-de-France', 'Paris', 'Seine-et-Marne', 'Val-de-Marne', 'Seine-Saint-Denis'],
} as const;

/** Métadonnées par défaut de la nouvelle direction artistique (déc. 2026). */
export const seo = {
  title: 'hyverr · Automatisation, outils métier et infogérance pour TPE et PME en Île-de-France',
  description:
    "Automatisation des processus, agents IA, outils internes, migrations et assistance informatique pour les TPE et PME d'Île-de-France. Un interlocuteur unique, audit offert, devis sous 48 h.",
} as const;

export const defaultMeta = {
  title: 'hyverr — Prestataire informatique de proximité, Seine-et-Marne et Est parisien',
  description:
    "Assistance, sécurité et automatisation informatique pour les TPE, indépendants et petites structures de Seine-et-Marne et de l'Est parisien. Un seul interlocuteur, réponse sous 24 h.",
} as const;
