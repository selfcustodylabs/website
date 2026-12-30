import React from "react";
import Link from "@docusaurus/Link";

import styles from "./PageList.module.css";

/**
 * Pages in reading order: the page's H1 and the first sentence of its opening
 * answer. The whole row is the link.
 *
 * @param {object} props
 * @param {Array<object>} props.pages - siteIndex entries
 */
export default function PageList({ pages }) {
  return (
    <ol className={styles.list}>
      {pages.map((page) => (
        <li key={page.permalink} className={styles.row}>
          <span className={`scl-mark ${styles.mark}`} aria-hidden="true" />
          <h3 className={styles.name}>
            <Link to={page.permalink}>{page.name}</Link>
          </h3>
          <p className={styles.lead}>{page.lead}</p>
        </li>
      ))}
    </ol>
  );
}
