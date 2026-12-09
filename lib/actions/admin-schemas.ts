import { z } from "zod";
import { optionalText } from "@/lib/actions/schemas";

/** A URL is optional in the editor, but blank values are stored as null. */
const optionalUrl = z
  .string()
  .trim()
  .max(2_000, "Please use a shorter URL.")
  .optional()
  .transform((value) => (value ? value : undefined))
  .refine(
    (value) => !value || /^https?:\/\//i.test(value) || value.startsWith("/"),
    "Enter a valid http(s) URL or site path.",
  );

const optionalNumber = z.preprocess(
  (value) => {
    if (value === "" || value === null || value === undefined) return undefined;
    if (typeof value === "string") return Number(value);
    return value;
  },
  z
    .union([z.number(), z.nan(), z.undefined()])
    .transform((value) => (Number.isFinite(value) ? value : undefined)),
);

export const slug = z
  .string()
  .trim()
  .min(1, "Enter a URL slug.")
  .max(120, "Keep the slug under 120 characters.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and single hyphens only.",
  );

export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

/**
 * `datetime-local` represents wall time. SRN operates in Nigeria, which is
 * UTC+01:00 all year and has no daylight-saving transition to infer.
 */
export const lagosDateTime = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Enter a date and time.")
  .transform((value) => new Date(`${value}:00+01:00`).toISOString());

const optionalLagosDateTime = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? lagosDateTime.parse(value) : undefined));

const jsonValue: z.ZodType<unknown> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValue),
    z.record(z.string(), jsonValue),
  ]),
);

export const richTextJson = z
  .union([jsonValue, z.string()])
  .optional()
  .transform((value) => {
    if (!value || value === "") return undefined;
    if (typeof value !== "string") return value;
    try {
      return JSON.parse(value) as unknown;
    } catch {
      throw new z.ZodError([
        { code: "custom", path: [], message: "The editor content is invalid." },
      ]);
    }
  });

export const eventSchema = z
  .object({
    title: z.string().trim().min(1, "Enter an event title.").max(180),
    slug,
    description_rich: richTextJson,
    type: z.enum(["webinar", "course", "mentorship", "workshop"]),
    starts_at: lagosDateTime,
    ends_at: optionalLagosDateTime,
    location_type: z.enum(["online", "in_person"]),
    location_or_link: optionalText(500),
    registration_url: optionalUrl,
    registration_opens: optionalLagosDateTime,
    registration_closes: optionalLagosDateTime,
    capacity: optionalNumber.refine(
      (value) => value === undefined || (Number.isInteger(value) && value > 0),
      "Capacity must be a whole number greater than zero.",
    ),
    banner_url: optionalUrl,
    recording_url: optionalUrl,
    price_kobo: optionalNumber.refine(
      (value) => value === undefined || (Number.isInteger(value) && value >= 0),
      "Price must be a whole number of kobo.",
    ),
    currency: z.enum(["NGN", "USD"]).default("NGN"),
  })
  .refine((value) => !value.ends_at || value.ends_at >= value.starts_at, {
    path: ["ends_at"],
    message: "The end time must be after the start time.",
  });

export const newsSchema = z.object({
  category: z.enum(["news", "call", "blog"]).default("news"),
  title: z.string().trim().min(1, "Enter a news title.").max(180),
  slug,
  body_rich: richTextJson,
  excerpt: optionalText(500),
  featured_image_url: optionalUrl,
  author: optionalText(160),
  published_at: optionalLagosDateTime,
});

export const resourceSchema = z.object({
  title: z.string().trim().min(1, "Enter a resource title.").max(180),
  slug,
  description: optionalText(600),
  category: z.enum(["guide", "template", "webinar", "tool", "publication"]),
  body_rich: richTextJson,
  file_url: optionalUrl,
  external_url: optionalUrl,
  thumbnail_url: optionalUrl,
});

/* Sprint 5.7 — `covers` and `for_who` are jsonb string arrays edited as
   one-item-per-line textareas. Splitting here (rather than shipping a repeater
   widget) keeps the editing model obvious; blank lines are dropped so a
   trailing newline never becomes an empty bullet on the public page. */
const linesToArray = z
  .string()
  .trim()
  .optional()
  .transform((value) =>
    (value ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  );

export const programmeSchema = z.object({
  title: z.string().trim().min(1, "Enter a programme title.").max(180),
  slug,
  tagline: optionalText(240),
  audience: optionalText(160),
  format: optionalText(160),
  duration: optionalText(160),
  intro: optionalText(2_000),
  covers: linesToArray,
  for_who: linesToArray,
  cta_kind: z.enum(["apply", "interest", "partner"]),
  cta_label: optionalText(80),
  icon_name: z.string().trim().min(1).max(60),
  feature_image_url: optionalUrl,
  body_rich: richTextJson,
});

/* Sprint 6.2 — courses and cohorts.
 *
 * A course carries the teaching; a cohort carries one run of it. Splitting the
 * schemas the same way the tables are split is what keeps "duplicate a cohort"
 * a cheap operation: nothing in the syllabus is repeated per run. */

export const courseSchema = z.object({
  title: z.string().trim().min(1, "Enter a course title.").max(180),
  slug,
  programme_id: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : undefined)),
  summary: optionalText(600),
  level: z.enum(["introductory", "intermediate", "advanced"]),
  delivery: z.enum(["online", "in_person", "blended"]),
  duration_label: optionalText(120),
  learning_outcomes: linesToArray,
  prerequisites: linesToArray,
  featured_image_url: optionalUrl,
  body_rich: richTextJson,
});

/* A `date` input is a calendar day with no time and no zone — a cohort starts
   "on the 6th", not at an instant. Storing it as a bare YYYY-MM-DD in a `date`
   column avoids the timezone shift that would come from parsing it into a
   timestamp, which is how a course that starts on the 6th ends up advertised as
   starting on the 5th. */
const optionalDate = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined))
  .refine(
    (value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value),
    "Enter a date.",
  );

export const cohortSchema = z
  .object({
    course_id: z.string().trim().min(1, "Choose a course."),
    label: z.string().trim().min(1, "Enter a cohort name.").max(180),
    slug,
    starts_on: optionalDate,
    ends_on: optionalDate,
    enrolment_opens: optionalLagosDateTime,
    enrolment_closes: optionalLagosDateTime,
    capacity: optionalNumber,
    // Entered in naira, stored in kobo — the same minor-unit posture as
    // events.price_kobo (§13.1). 0 is the free tier (decision 4).
    price_naira: optionalNumber,
    currency: z.enum(["NGN", "USD"]),
    pacing: z.enum(["self_paced", "cohort_paced"]),
  })
  .transform(({ price_naira, ...rest }) => ({
    ...rest,
    price_kobo: Math.round(Number(price_naira ?? 0) * 100),
  }))
  .refine(
    (value) =>
      !value.ends_on || !value.starts_on || value.ends_on >= value.starts_on,
    { message: "The end date cannot be before the start date.", path: ["ends_on"] },
  )
  .refine(
    (value) =>
      !value.enrolment_closes ||
      !value.enrolment_opens ||
      value.enrolment_closes >= value.enrolment_opens,
    {
      message: "Enrolment cannot close before it opens.",
      path: ["enrolment_closes"],
    },
  )
  .refine(
    (value) => Number.isFinite(value.price_kobo) && value.price_kobo >= 0,
    { message: "Enter a price of 0 or more.", path: ["price_naira"] },
  )
  .refine(
    (value) => value.capacity === undefined || Number(value.capacity) > 0,
    { message: "Capacity must be at least 1, or blank for no limit.", path: ["capacity"] },
  );

/* Sprint 6.3 — curriculum.
 *
 * A module belongs to a course OR a cohort, never both and never neither. The
 * form sends whichever it was opened from as a hidden field; this schema is the
 * server-side half of that guarantee, matching the modules_one_parent database
 * constraint so a crafted FormData is refused twice. */
export const moduleSchema = z
  .object({
    course_id: optionalText(80),
    cohort_id: optionalText(80),
    title: z.string().trim().min(1, "Enter a module title.").max(180),
    summary: optionalText(600),
    release_rule: z.enum(["immediate", "on_date", "after_previous"]),
    release_on: optionalLagosDateTime,
  })
  .refine(
    (value) => Boolean(value.course_id) !== Boolean(value.cohort_id),
    {
      message: "A module must belong to either a course or a cohort.",
      path: ["course_id"],
    },
  )
  /* A date rule with no date would quietly behave as `immediate` and publish
     material early — the failure mode is "learners saw it before they should",
     which cannot be undone. Refuse it here as well as in the database. */
  .refine(
    (value) => value.release_rule !== "on_date" || Boolean(value.release_on),
    {
      message: "Choose the date this module opens.",
      path: ["release_on"],
    },
  );

export const lessonSchema = z.object({
  module_id: z.string().trim().min(1, "Choose a module."),
  title: z.string().trim().min(1, "Enter a lesson title.").max(180),
  summary: optionalText(600),
  body_rich: richTextJson,
  estimated_minutes: optionalNumber.refine(
    (value) => value === undefined || (Number.isInteger(value) && value > 0),
    "Enter a whole number of minutes, or leave it blank.",
  ),
});

export const teamSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(160),
  is_public: z.enum(["true", "false"]).default("true").transform((value) => value === "true"),
  role: optionalText(160),
  photo_url: optionalUrl,
  bio: optionalText(4_000),
  affiliation: optionalText(240),
  linkedin_url: optionalUrl,
  orcid_url: optionalUrl,
  group: z.enum([
    "executive",
    "scientific",
    "country_lead",
    "mentor",
    "programmes",
    "communications",
  ]),
});

export const testimonialSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(160),
  role: optionalText(160),
  photo_url: optionalUrl,
  quote: z.string().trim().min(1, "Enter a quote.").max(2_000),
});

export const partnerSchema = z.object({
  name: z.string().trim().min(1, "Enter a partner name.").max(160),
  logo_url: optionalUrl,
  url: optionalUrl,
});

/* Schemas for homepage, pages, impact_stats and reach_countries were removed
   in Sprint 5.9a along with their admin screens — those tables describe the
   website rather than SRN, and are no longer admin-editable (Design.md §8). */

export const adminSchemas = {
  events: eventSchema,
  news: newsSchema,
  resources: resourceSchema,
  programmes: programmeSchema,
  team: teamSchema,
  testimonials: testimonialSchema,
  partners: partnerSchema,
} as const;
