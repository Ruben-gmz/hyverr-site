import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

/** Un élément de liste : intitulé court, puis la précision. */
const item = z.object({ title: z.string(), text: z.string() });

/** Même chose, précédée d'une étiquette mono (« Étape 1 », « Sous 48 h »). */
const labelledItem = item.extend({ label: z.string() });

/**
 * Une prestation, dans la structure des huit blocs du gabarit.
 * L'ordre des champs suit celui de la page, de haut en bas.
 */
const prestations = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/prestations' }),
  schema: z.object({
    /** `projet` : vendu au projet, parcours daté. `socle` : abonnement mensuel. */
    etage: z.enum(['projet', 'socle']),
    /** Ordre d'affichage dans les listes et le menu. */
    ordre: z.number().default(0),

    // 1. En-tête
    eyebrow: z.string(),
    title: z.string(),
    lede: z.string(),
    /** Titre de l'onglet et de la SERP, s'il diffère du titre de la page. */
    seoTitle: z.string().optional(),
    description: z.string(),
    actions: z.object({
      primary: z.object({ label: z.string(), href: z.string() }),
      secondary: z.object({ label: z.string(), href: z.string() }),
    }),

    // 2. Vous vous reconnaissez ?
    scenes: z.object({
      eyebrow: z.string(),
      title: z.string(),
      /** Trois à cinq scènes vécues, au présent. */
      items: z.array(z.string()).min(3).max(5),
      /** La phrase qui retourne la situation : « ce n'est pas un manque de… ». */
      outro: z.string(),
    }),

    // 3. Pour qui
    profils: z.object({
      eyebrow: z.string(),
      title: z.string(),
      intro: z.string(),
      /** Décrits par leur situation, pas par leur secteur. */
      items: z.array(item).length(3),
    }),

    // 4. Ce que je fais
    prestations: z.object({
      eyebrow: z.string(),
      title: z.string(),
      /** Le positionnement, à gauche. Un paragraphe par entrée. */
      prose: z.array(z.string()),
      /** La liste des prestations, à droite. */
      items: z.array(labelledItem),
    }),

    // 5. Comment ça se passe
    deroule: z.object({
      eyebrow: z.string(),
      title: z.string(),
      intro: z.string(),
      /** Ce qui arrive dans l'heure, sous 48 h, après. */
      items: z.array(labelledItem),
    }),

    // 6. Sous le capot
    outils: z.object({
      eyebrow: z.string(),
      title: z.string(),
      intro: z.string(),
      rows: z.array(
        z.object({
          title: z.string(),
          text: z.string(),
          /** `dim` : un outil qu'on ne maîtrise qu'en surface. */
          tools: z.array(z.union([z.string(), z.object({ label: z.string(), dim: z.boolean() })])),
        }),
      ),
      note: z.string().optional(),
      /** Outil principal / Ce que vous recevez / Mon engagement. */
      reassurance: z.array(item).length(3),
    }),

    // 7. Tarifs
    tarifs: z.object({
      eyebrow: z.string(),
      title: z.string(),
      intro: z.string(),
      formules: z.array(
        z.object({
          title: z.string(),
          amount: z.string(),
          unit: z.string(),
          items: z.array(z.string()),
          featured: z.boolean().default(false),
        }),
      ),
      note: z.string().optional(),
    }),

    // 8. FAQ et bande de contact
    faq: z.object({
      eyebrow: z.string(),
      title: z.string(),
      items: z.array(z.object({ question: z.string(), answer: z.string() })).min(1),
    }),
    cta: z.object({ title: z.string(), text: z.string() }),

    /** Liens contextuels vers l'autre étage. Deux au plus, ce n'est pas un menu. */
    passerelles: z
      .array(z.object({ text: z.string(), label: z.string(), href: z.string() }))
      .max(2)
      .default([]),
  }),
});

export const collections = { prestations };
