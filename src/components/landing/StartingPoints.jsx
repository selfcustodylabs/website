import React from "react";
import Link from "@docusaurus/Link";

import styles from "./StartingPoints.module.css";

function Step({ to, when, children }) {
  return (
    <Link to={to} className={styles.step}>
      <span className="scl-mark" aria-hidden="true" />
      <span>
        <span className={styles.when}>{when} </span>
        {children}
      </span>
    </Link>
  );
}

/**
 * "Where are you starting from": a situation, the page to read first and the page
 * after it. Both have a ring that fills with orange when you point at the link.
 *
 * @param {object} props
 * @param {Array<{ situation: string, start: [string, string], then: [string, string] }>} props.routes
 *   each link is [permalink, label]
 */
export default function StartingPoints({ routes }) {
  return (
    <ul className={styles.list}>
      {routes.map((r) => (
        <li key={r.situation} className={styles.route}>
          <span className={styles.situation}>{r.situation}</span>
          <Step to={r.start[0]} when="Start with">
            {r.start[1]}
          </Step>
          <Step to={r.then[0]} when="Then">
            {r.then[1]}
          </Step>
        </li>
      ))}
    </ul>
  );
}
