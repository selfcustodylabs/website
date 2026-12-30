import React from "react";
import clsx from "clsx";

import styles from "./PageHead.module.css";

/**
 * The top of a landing page: the H1, the lede and actions on the left and, on
 * the pages that have one, a plate on the right.
 *
 * @param {object} props
 * @param {React.ReactNode} props.title - the page's H1
 * @param {React.ReactNode} props.children - lede and actions
 * @param {React.ReactNode} [props.plate] - SeedPlate or IndexPlate
 * @param {boolean} [props.home] - the homepage's larger H1 and wider plate
 */
export default function PageHead({ title, children, plate, home = false }) {
  return (
    <header className={clsx("scl-wide", styles.head, plate && styles.split, home && styles.home)}>
      <div className={styles.words}>
        <h1 className={styles.title}>{title}</h1>
        {children}
      </div>
      {plate}
    </header>
  );
}

/**
 * Short facts about the page in one strip across the screen.
 *
 * @param {{ items: React.ReactNode[] }} props
 */
export function Facts({ items }) {
  return (
    <div className={styles.facts}>
      <ul className="scl-wide">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
