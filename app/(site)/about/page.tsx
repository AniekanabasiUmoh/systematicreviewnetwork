import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";

import { Section, Container, Prose } from "@/components/ui/Section";
import { PageHeader } from "@/components/ui/PageHeader";
import { RichText } from "@/components/ui/RichText";
import { Thread } from "@/components/ui/Thread";
import { CTABand } from "@/components/ui/Cards";
import { getPageBySlug, getMedia } from "@/lib/queries";

/* Story/mission/values come from the editable `pages.about` row. */

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "About",
  description:
    "From ACSRM to the Systematic Reviews Network. Building capacity for systematic reviews and meta-analyses across low- and middle-income countries.",
};

export default async function AboutPage() {
  const [page, headerPhoto] = await Promise.all([
    getPageBySlug("about"),
    getMedia("drive-selected/2026-09/ghana1.jpg"),
  ]);

  if (!page) notFound();

  return (
    <>
      <PageHeader
        eyebrow="About SRN"
        title="Better evidence, built where it's needed most."
        lede="Formerly ACSRM, SRN launched in 2022 as a network strengthening the capacity of researchers and policymakers across Africa and beyond to produce, interpret, and apply systematic reviews and meta-analyses that stand up to scrutiny and inform real-world decisions."
        imageUrl={headerPhoto?.url}
        imageAlt={headerPhoto?.alt ?? ""}
      />

      {/* Story / mission / values, from the editable page body. */}
      <Section surface="paper">
        <Prose>
          <RichText body={page.body_rich} />
          <p>
            <Link href="/team" className="text-ink font-semibold underline underline-offset-4">
              Meet the SRN team
            </Link>
          </p>
        </Prose>
      </Section>

      <Container>
        <Thread />
      </Container>

      {/* Partner CTA. */}
      <Section surface="paper">
        <Container>
          <CTABand
            heading="Bring evidence synthesis training to your institution."
            body="Host a workshop, sponsor researchers, or co-create evidence with SRN. We work with institutions and funders across low- and middle-income countries."
            buttonLabel="Partner with SRN"
            buttonHref="/partner"
          />
        </Container>
      </Section>
    </>
  );
}
