import React from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import Head from "@docusaurus/Head";

import { GuideGroupTable } from "@site/src/components/landing/GuideTable";
import IndexPlate from "@site/src/components/landing/IndexPlate";
import PageHead, { Facts } from "@site/src/components/landing/PageHead";
import Section from "@site/src/components/landing/Section";
import { groupGuides } from "@site/src/components/landing/guideGroups";
import { allGuides, absolute, lastChange } from "@site/src/components/landing/siteIndex";
import { formatDate } from "@site/src/data/guideFacts";

const TITLE = "Bitcoin Self-Custody Guides: Setup, Security & Privacy";
const DESCRIPTION =
  "Step-by-step Bitcoin guides: hardware wallet setup, seed generation, multisig configuration, node setup, privacy tools, and security best practices.";

export default function GuidesPage() {
  const guides = allGuides();
  const groups = groupGuides(guides);
  const listed = groups.flatMap((g) => g.guides);
  const reviewed = guides.filter((g) => g.guide.reviewed || g.guide.verified).length;
  const updated = formatDate(lastChange());

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Bitcoin Self-Custody Guides",
    description: DESCRIPTION,
    url: absolute("/guides/"),
    isPartOf: { "@id": "https://selfcustodylabs.com/#website" },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: listed.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: g.title,
        url: absolute(g.permalink),
      })),
    },
  };

  return (
    <Layout title={TITLE} description={DESCRIPTION}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Head>
      <main>
        <PageHead
          title={
            <>
              <span className="scl-nowrap">Self-custody</span> guides
            </>
          }
          plate={
            <IndexPlate
              label="Guides by subject"
              unit="guide"
              sections={groups.map((g) => ({ id: g.id, name: g.label, count: g.guides.length }))}
            />
          }
        >
          <p>
            {guides.length} hands-on guides, each with the time and skill it takes. Several run over
            more than one page, and every guide shows the date it last changed. If a term is new to you,
            the{" "}
            <Link to="/learn/" className="scl-link">
              Learn
            </Link>{" "}
            pages explain it first.
          </p>
          <div className="scl-actions">
            <Link to="/docs/learn/keys/random/" className="scl-btn scl-btn--hot">
              Start with a dice seed
            </Link>
            <Link to="/worksheets/" className="scl-btn">
              Worksheets
            </Link>
          </div>
        </PageHead>

        <Facts
          items={[
            `${reviewed} of ${guides.length} reviewed against their sources`,
            ...(updated ? [`Last change ${updated}`] : []),
          ]}
        />

        {groups.map((group) => (
          <Section key={group.id} id={group.id} title={group.label} description={group.description}>
            <GuideGroupTable guides={group.guides} label={group.label} />
          </Section>
        ))}
      </main>
    </Layout>
  );
}
