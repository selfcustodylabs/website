import React from "react";
import Link from "@docusaurus/Link";

import styles from "./IndexPlate.module.css";

/**
 * A page's sections stamped on a steel plate, one row each: its name, and one
 * punched hole for every page in it. Each row jumps to its section.
 *
 * @param {object} props
 * @param {string} props.label - accessible name, e.g. "Sections on this page"
 * @param {string} props.unit - what a hole stands for: "page" or "guide"
 * @param {Array<{ id: string, name: string, count: number }>} props.sections
 */
export default function IndexPlate({ label, unit, sections }) {
  return (
    <nav className={styles.plate} aria-label={label}>
      <ol>
        {sections.map(({ id, name, count }) => (
          <li key={id}>
            <Link to={`#${id}`} className={styles.row}>
              <span className={styles.name}>{name}</span>
              <span className={styles.holes} aria-hidden="true">
                {Array.from({ length: count }, (_, i) => (
                  <i key={i} />
                ))}
              </span>
              <span className="scl-sr">
                {count} {unit}
                {count === 1 ? "" : "s"}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <p className={styles.key}>One hole for each {unit}</p>
    </nav>
  );
}
