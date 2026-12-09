import type { Metadata } from "next";

import { Section, Container } from "@/components/ui/Section";
import { PageHeader } from "@/components/ui/PageHeader";
import { PersonCard, CTABand } from "@/components/ui/Cards";
import { getTeamMembers } from "@/lib/queries";
import type { Database } from "@/lib/database.types";

/* Team members are grouped in a fixed order; within a
   group, order comes from sort_order alone (staff-controllable). Headshots are
   greyscale, returning to colour on hover (PersonCard); where a photo is not
   yet uploaded, a labelled placeholder shows rather than a stock face. */

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Team",
  description:
    "The people behind the Systematic Reviews Network: executive, scientific committee, country leads, and mentors.",
};

type Group = Database["public"]["Enums"]["team_group"];

/* Group display order + headings. The map fixes the on-page order; the DB only
   controls order within each group. */
/* The six organisation groups are intentionally ordered here so the public
   page remains stable while admins control order within each group. */
const GROUPS: { key: Group; label: string }[] = [
  { key: "executive", label: "Executive" },
  { key: "scientific", label: "Scientific & advisory committee" },
  { key: "country_lead", label: "Country leads" },
  { key: "mentor", label: "Mentors & facilitators" },
  { key: "programmes", label: "Programmes committee" },
  { key: "communications", label: "Communications team" },
];

/* Every team member currently carries a generated placeholder bio of the form
   "<Name> is part of the Systematic Reviews Network team, contributing to
   SRN's training, mentorship, and research programmes." It is filler, and
   showing it behind a "Read more" would promise a biography and deliver
   nothing. Real bios have been requested from the team.

   So: recognise the template and treat it as absent. Cards fall back to name,
   role and affiliation, exactly as before. As each real bio is written through
   the admin, that person's disclosure appears on its own — no code change and
   no all-or-nothing switch. Delete this once every bio is real. */
const PLACEHOLDER_BIO =
  /is part of the Systematic Reviews Network team, contributing to SRN's training, mentorship, and research programmes\.?$/;

function realBio(bio: string | null): string | null {
  if (!bio) return null;
  return PLACEHOLDER_BIO.test(bio.trim()) ? null : bio;
}

export default async function TeamPage() {
  const team = await getTeamMembers();

  const byGroup = (g: Group) => team.filter((m) => m.group === g);

  return (
    <>
      <PageHeader title="Systematic Reviews Network team" />

      {GROUPS.map(({ key, label }, i) => {
        const members = byGroup(key);
        if (members.length === 0) return null;
        return (
          <Section key={key} surface={i % 2 === 0 ? "paper" : "mist"}>
            <Container>
              <h2 className="text-display text-ink text-h3">{label}</h2>
              <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
                {members.map((m) => (
                  <PersonCard
                    key={m.id}
                    name={m.name}
                    role={m.role}
                    affiliation={m.affiliation}
                    photoUrl={m.photo_url}
                    linkedinUrl={m.linkedin_url}
                    orcidUrl={m.orcid_url}
                    bio={realBio(m.bio)}
                  />
                ))}
              </div>
            </Container>
          </Section>
        );
      })}

      <Section surface="paper">
        <Container>
          <CTABand
            heading="Want to teach, mentor, or join a cohort?"
            body="SRN grows through its people. If you'd like to contribute as a mentor or facilitator, or train with us, we'd like to hear from you."
            buttonLabel="Get in touch"
            buttonHref="/contact"
          />
        </Container>
      </Section>
    </>
  );
}
