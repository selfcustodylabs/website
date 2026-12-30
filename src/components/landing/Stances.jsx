import React from "react";
import Link from "@docusaurus/Link";

import InlineLinks from "@site/src/components/InlineLinks";
import { positions } from "@site/src/data/positions";
import photo from "./img/seedsigner-cutout.webp";
import styles from "./Stances.module.css";

/** A position by its subject. Throws: the homepage must not lose one to a rename. */
function position(subject) {
  const found = positions.find((p) => p.subject === subject);
  if (!found) throw new Error(`[home] no position on "${subject}" in src/data/positions.js`);
  return found;
}

const heading = (p) => `${p.subject}: ${p.stance}`;
const FEATURED = ["SeedSigner", "Coldcard"];

/** What we recommend most, with the photograph and the caveat that goes with it. */
export function Favourite() {
  const p = position("SeedSigner");
  return (
    <section className={styles.deep} aria-labelledby="favourite">
      <div className={`scl-wide ${styles.favourite}`}>
        <img
          src={photo}
          width="1029"
          height="452"
          alt="A finished SeedSigner in an orange printed case, with a small screen and buttons"
          loading="lazy"
          decoding="async"
        />
        <div>
          <h2 id="favourite" className={styles.title}>
            {heading(p)}
          </h2>
          <p className={styles.text}>
            <InlineLinks text={p.text} className="scl-link" />
          </p>
          <div className="scl-actions">
            <Link to="/docs/seedsigner/" className="scl-btn">
              Read why
            </Link>
            <Link to="/docs/reference/hardware-wallet-comparison/" className="scl-btn">
              Compare hardware wallets
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The one we warn about, in orange across the page. */
export function Warning() {
  const p = position("Coldcard");
  return (
    <section className={styles.warning} aria-labelledby="warning">
      <div className={`scl-wide ${styles.split}`}>
        <div>
          <h2 id="warning" className={styles.title}>
            {heading(p)}
          </h2>
          <p className={styles.text}>{p.brief}</p>
          <Link to="/docs/learn/wallets/coldcard-entropy-incident/" className="scl-btn">
            Check if you are affected
          </Link>
        </div>
        <dl className={styles.figures}>
          {p.figures.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** The other standing positions, one to a row. */
export function OtherStances() {
  return (
    <div className="scl-tw">
      <table role="table" className="scl-table scl-table--pairs">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">
              Position
            </th>
            <th role="columnheader" scope="col">
              Reason
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {positions
            .filter((p) => !FEATURED.includes(p.subject))
            .map((p) => (
              <tr key={p.subject} role="row">
                <th role="rowheader" scope="row">
                  {heading(p)}
                </th>
                <td role="cell">
                  <InlineLinks text={p.text} className="scl-link" />
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
