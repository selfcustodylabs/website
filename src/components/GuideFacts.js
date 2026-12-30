import React from "react";
import { useDoc } from "@docusaurus/plugin-content-docs/client";

import { guideFacts } from "@site/src/data/guideFacts";
import styles from "./doc/GuideFacts.module.css";

/** A value longer than this gets a row of its own, so it is not squeezed into a cell. */
const CELL_CHARS = 24;

/**
 * The facts of a hands-on guide (time, cost, level, reviewed or verified,
 * updated), from the page's `guide:` frontmatter. See src/data/guideFacts.js
 * for the fields and the rule on `verified`.
 *
 * Place it in MDX as `<GuideFacts />` after the opening paragraph, never
 * between the H1 and the answer (CLAUDE.md rule 7).
 */
export default function GuideFacts() {
  const { frontMatter, metadata } = useDoc();
  const { facts, needs } = guideFacts(frontMatter.guide, metadata.lastUpdatedAt);
  if (facts.length === 0 && !needs) return null;

  const isShort = ([, value]) => value.length <= CELL_CHARS;
  const rows = [...facts.filter((f) => !isShort(f)), ...(needs ? [["You need", needs]] : [])];
  const fact = ([label, value]) => (
    <div key={label} className={styles.fact}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );

  return (
    <div className={styles.wrap}>
      <dl className={styles.cells}>{facts.filter(isShort).map(fact)}</dl>
      {rows.length > 0 ? <dl className={styles.rows}>{rows.map(fact)}</dl> : null}
    </div>
  );
}
