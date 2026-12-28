import { z } from 'zod';

// Editors use empty URLs for placeholders and "#" for links still being drafted.
const href = z.string().refine(value => {
  if (!value || value.startsWith('#')) return true;
  if (value.startsWith('/')) return !/^\/[\/\\]/.test(value) && !/[\u0000-\u0020\\]/.test(value);
  return /^(https?:\/\/|mailto:|tel:)/i.test(value);
}, 'Use an HTTPS, HTTP, mail, telephone, or site-relative link.');
const text = z.string();
const id = z.number().finite();
const image = z.object({ url: href, alt: text.optional(), hint: text.optional() });
const event = z.object({
  id, title: text, date: text, description: text,
  category: z.enum(['Workshop', 'Competition', 'Talk', 'Social']),
  imageUrl: href, imageHint: text,
  gallery: z.array(z.object({ url: href, alt: text, hint: text })).optional(),
});

export const contentSchema = z.object({
  home: z.object({
    heroTitle: text, heroSubtitle: text, centralTitle: text, centralSubtitle: text,
    eventsTitle: text, eventsSubtitle: text, aboutTitle: text, aboutParagraph: text,
    cslTitle: text, cslParagraph: text,
  }),
  about: z.object({
    title: text, subtitle: text, missionTitle: text, missionParagraph: text,
    teamTitle: text, teamSubtitle: text,
  }),
  images: z.object({
    logo: image, aboutSection: image, cslSection: image, aboutCarousel: z.array(image),
  }),
  contact: z.object({ title: text, subtitle: text, email: text, address: text }),
  teams: z.array(z.object({
    id, name: text, description: text,
    members: z.array(z.object({
      id, name: text, role: text, imageUrl: href, imageHint: text, bio: text,
      contact: z.object({
        email: text, linkedin: href, github: href, instagram: href.optional(), phone: text.optional(),
      }),
    })),
  })),
  cslClasses: z.array(z.object({
    id, title: text, description: text, longDescription: text.optional(), imageUrl: href,
    imageHint: text, gallery: z.array(image).optional(),
    links: z.array(z.object({ id, title: text, href })).optional(),
  })),
  upcomingEvents: z.array(event),
  pastEvents: z.array(event),
  resources: z.array(z.object({
    id, title: text, description: text, type: z.enum(['PDF', 'Link', 'External Link']), href,
  })),
  footer: z.object({
    tagline: text, copyright: text,
    quickLinks: z.array(z.object({ id, label: text, href })),
    socialLinks: z.array(z.object({
      id, platform: z.enum(['email', 'whatsapp', 'instagram', 'discord', 'github', 'linkedin']),
      href: text,
    }).refine(link => link.platform === 'email' || href.safeParse(link.href).success, {
      path: ['href'],
      message: 'Enter a valid social link.',
    })),
  }),
});

export type AppContent = z.infer<typeof contentSchema>;
export type ContentSection = keyof AppContent;
export type ContentVersions = Partial<Record<ContentSection, number>>;
export const contentSections = Object.keys(contentSchema.shape) as ContentSection[];

export const sectionUpdateSchema = z.object({
  section: contentSchema.keyof(),
  version: z.number().int().nonnegative().safe(),
  value: z.unknown(),
}).transform((update, context) => {
  const result = contentSchema.shape[update.section].safeParse(update.value);
  if (!result.success) {
    for (const issue of result.error.issues) {
      context.addIssue({ ...issue, path: [update.section, ...issue.path] });
    }
    return z.NEVER;
  }
  return { ...update, value: result.data };
});

export const contentUpdatesSchema = z.array(sectionUpdateSchema)
  .min(1)
  .max(contentSections.length)
  .refine(updates => new Set(updates.map(update => update.section)).size === updates.length,
    'Each content section may be saved only once per request.');

export type SectionUpdate = z.infer<typeof sectionUpdateSchema>;
