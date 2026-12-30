import React from "react";
import clsx from "clsx";
import useBrokenLinks from "@docusaurus/useBrokenLinks";

import styles from "./landing.module.css";

/**
 * A titled block of a landing page.
 *
 * @param {object} props
 * @param {string} props.id - anchor id for the heading
 * @param {React.ReactNode} props.title
 * @param {React.ReactNode} [props.description]
 * @param {boolean} [props.deep] - on the recessed background, edge to edge
 * @param {React.ReactNode} props.children
 */
export default function Section({ id, title, description, deep = false, children }) {
  // Tells the build's link checker this anchor exists, so links to it are checked.
  useBrokenLinks().collectAnchor(id);
  return (
    <section className={clsx(styles.section, deep && styles.deep)} aria-labelledby={id}>
      <div className="scl-wide">
        <h2 id={id} className={styles.sectionTitle}>
          {title}
        </h2>
        {description ? <p className={styles.sectionText}>{description}</p> : null}
        {children}
      </div>
    </section>
  );
}
