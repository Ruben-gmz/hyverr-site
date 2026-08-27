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
} as const;

export const defaultMeta = {
  title: 'hyverr — Prestataire informatique de proximité, Seine-et-Marne et Est parisien',
  description:
    "Assistance, sécurité et automatisation informatique pour les TPE, indépendants et petites structures de Seine-et-Marne et de l'Est parisien. Un seul interlocuteur, réponse sous 24 h.",
} as const;
