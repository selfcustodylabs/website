import React from "react";
import Layout from "@theme/Layout";
import Link from "@docusaurus/Link";
import Head from "@docusaurus/Head";

import { worksheets } from "@site/src/data/worksheets";
import { absolute } from "@site/src/components/landing/siteIndex";
import PageHead from "@site/src/components/landing/PageHead";
import styles from "@site/src/components/landing/landing.module.css";

const TITLE = "Printable Bitcoin Self-Custody Worksheets";
const DESCRIPTION =
  "Printable worksheets for the parts of self-custody done on paper: a dice seed grid, a passphrase sheet, a multisig record, backup and deposit checks.";

export default function WorksheetsIndex() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Printable worksheets",
    description: DESCRIPTION,
    url: absolute("/worksheets/"),
    isPartOf: { "@id": "https://selfcustodylabs.com/#website" },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: worksheets.map((w, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: w.heading,
        url: absolute(`/worksheets/${w.slug}/`),
      })),
    },
  };

  return (
    <Layout title={TITLE} description={DESCRIPTION}>
      <Head>
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
      </Head>
      <main className={styles.page}>
        <PageHead title="Worksheets">
          <p>
            Paper forms for the parts of self-custody that happen at a desk, away from a computer: the
            dice grid for a seed you make yourself and the word table that goes with it, a passphrase
            sheet, a multisig record, a backup test, the checks before a first deposit, and a letter for
            your heirs. Print one from its page, or download it as a PDF in A4 or US Letter. Nothing is
            typed into this site: the forms are filled in by hand.
          </p>
        </PageHead>
        <div className="scl-wide">
          <table role="table" className={`scl-table scl-table--links ${styles.sheets}`}>
            <thead role="rowgroup">
              <tr role="row">
                {["Worksheet", "What it is for", "Download"].map((h) => (
                  <th key={h} role="columnheader" scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {worksheets.map((w) => (
                <tr key={w.slug} role="row">
                  <th role="rowheader" scope="row" className="scl-rowname">
                    <Link to={`/worksheets/${w.slug}/`} className="scl-link">
                      {w.heading}
                    </Link>
                  </th>
                  <td role="cell">
                    {w.description} Guide:{" "}
                    <Link to={w.guide[0]} className="scl-link">
                      {w.guide[1]}
                    </Link>
                    .
                  </td>
                  <td role="cell">
                    <a href={`/worksheets/${w.slug}-a4.pdf`} className="scl-link">
                      A4
                    </a>
                    <a href={`/worksheets/${w.slug}-letter.pdf`} className="scl-link">
                      US Letter
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </Layout>
  );
}
