import React from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";

import GuideTable from "@site/src/components/landing/GuideTable";
import NotesTable from "@site/src/components/landing/NotesTable";
import PageHead, { Facts } from "@site/src/components/landing/PageHead";
import PageList from "@site/src/components/landing/PageList";
import Section from "@site/src/components/landing/Section";
import SeedPlate from "@site/src/components/landing/SeedPlate";
import { Favourite, OtherStances, Warning } from "@site/src/components/landing/Stances";
import StartingPoints from "@site/src/components/landing/StartingPoints";
import { groupGuides } from "@site/src/components/landing/guideGroups";
import { allGuides, getDoc, lastChange, notes, sidebars } from "@site/src/components/landing/siteIndex";
import { currentAdvisory } from "@site/src/data/advisories";
import { formatDate } from "@site/src/data/guideFacts";
import styles from "@site/src/components/landing/landing.module.css";

/** Situations and where each should start: the short form of the Start Here table. */
const ROUTES = [
  {
    situation: "New to bitcoin",
    start: ["/docs/learn/fundamentals/what-is-bitcoin/", "What is Bitcoin?"],
    then: ["/docs/learn/fundamentals/what-is-self-custody/", "What self-custody means"],
  },
  {
    situation: "Your bitcoin is on an exchange",
    start: ["/docs/wallet-setup/hardware-wallet/", "Set up a hardware wallet"],
    then: ["/docs/wallet-setup/before-you-deposit/", "Checks before you deposit"],
  },
  {
    situation: "You already use a hardware wallet",
    start: ["/docs/wallet-setup/backup-verification/", "Test your backup"],
    then: ["/docs/learn/keys/passphrase/", "Add a passphrase"],
  },
  {
    situation: "You hold a life-changing amount",
    start: ["/docs/learn/wallets/multisig/", "Multisig"],
    then: ["/docs/learn/wallets/air-gapped-wallets/", "Air-gapped signing"],
  },
  {
    situation: "You need privacy, or face a higher risk",
    start: ["/docs/learn/privacy/why-privacy-matters/", "Why privacy matters"],
    then: ["/docs/learn/privacy/coinjoin/", "CoinJoin"],
  },
  {
    situation: "You want to run your own node",
    start: ["/docs/bitcoin-node/", "What a node setup takes"],
    then: ["/docs/bitcoin-node/parmanode-setup/", "Install it with Parmanode"],
  },
  {
    situation: "Not sure what you are defending against",
    start: ["/docs/learn/fundamentals/threat-models/", "Threat models"],
    then: ["/docs/learn/fundamentals/choosing-your-path/", "Choose your setup"],
  },
];

/** The Start Here section of the learn sidebar: its overview, then its pages in order. */
function firstPages() {
  const start = "/docs/learn/fundamentals/";
  const group = sidebars.learn.find((g) => g.link === start);
  if (!group) throw new Error(`[home] no learn sidebar category links to ${start}`);
  return [start, ...group.items.filter((p) => p !== start)].map(getDoc);
}

function Bulletin({ advisory }) {
  return (
    <aside className={styles.bulletin} aria-label="Current advisory">
      <div className="scl-wide">
        <h2>{advisory.title}</h2>
        <p>
          {formatDate(advisory.date)}. {advisory.summary}
        </p>
        <ul>
          {[...advisory.links, { to: "/docs/reference/advisories/", label: "All incidents since 2013" }].map(
            (l) => (
              <li key={l.to}>
                <Link to={l.to} className="scl-link">
                  {l.label}
                </Link>
              </li>
            ),
          )}
        </ul>
      </div>
    </aside>
  );
}

export default function Home() {
  const guides = allGuides();
  const updated = formatDate(lastChange());

  return (
    <Layout
      title="Bitcoin Self-Custody Guides & Tutorials"
      description="Learn Bitcoin self-custody: hardware wallet setup, seed phrase security, multisig configurations, privacy best practices, and running your own node. Free step-by-step guides."
    >
      <main>
        {currentAdvisory ? <Bulletin advisory={currentAdvisory} /> : null}

        <PageHead
          home
          title={
            <>
              Hold your own <span className="scl-nowrap">Bitcoin keys.</span>
            </>
          }
          plate={<SeedPlate />}
        >
          <p>
            How to do it, step by step: making a seed with dice, setting up a hardware wallet, multisig,
            running your own node, and flashing Libreboot onto a ThinkPad. Every guide states how long
            it takes and the skill it needs.
          </p>
          <div className="scl-actions">
            <Link to="#start" className="scl-btn scl-btn--hot">
              Find your starting point
            </Link>
            <Link to="/guides/" className="scl-btn">
              All {guides.length} guides
            </Link>
          </div>
        </PageHead>

        <Facts
          items={[
            "No affiliate links",
            "No sponsors",
            <>
              Source public on{" "}
              <Link to="https://github.com/selfcustodylabs/website" className="scl-link">
                GitHub
              </Link>
            </>,
            updated ? `Last change ${updated}` : "Corrected in public",
          ]}
        />

        <Section
          id="start"
          title="Where are you starting from?"
          description="Pick the line that describes you. Each names the page to read first and the one after it."
        >
          <StartingPoints routes={ROUTES} />
        </Section>

        <Section
          id="guides"
          title={`All ${guides.length} guides`}
          description={
            <>
              Sort by any column, or show one subject. The forms you fill in by hand are under{" "}
              <Link to="/worksheets/" className="scl-link">
                worksheets
              </Link>
              .
            </>
          }
        >
          <GuideTable groups={groupGuides(guides)} />
        </Section>

        <Favourite />
        <Warning />

        <Section
          id="positions"
          title="Where else we stand"
          description={
            <>
              Our other standing recommendations.{" "}
              <Link to="/about/" className="scl-link">
                Why, and how we decide
              </Link>
            </>
          }
        >
          <OtherStances />
        </Section>

        <Section
          id="read-first"
          deep
          title="What self-custody is"
          description={
            <>
              What holding your own keys means, what happens to coins left on an exchange, and what you
              are defending against. Read in this order, or see{" "}
              <Link to="/learn/" className="scl-link">
                every concept
              </Link>
              .
            </>
          }
        >
          <PageList pages={firstPages()} />
        </Section>

        <Section
          id="notes"
          title="What changed, and why"
          description={
            <>
              Dated notes on recommendations dropped and guides rewritten.{" "}
              <Link to="/notes/" className="scl-link">
                All {notes.length} notes
              </Link>
            </>
          }
        >
          <NotesTable notes={notes.slice(0, 3)} />
          <p className={styles.closing}>
            Self Custody Labs is published under a pseudonym, with the full source and history of every
            page{" "}
            <Link to="https://github.com/selfcustodylabs/website" className="scl-link">
              on GitHub
            </Link>
            . Mistakes get corrected in public:{" "}
            <Link to="/about/" className="scl-link">
              how to reach us and check who we are
            </Link>
            .
          </p>
        </Section>
      </main>
    </Layout>
  );
}
