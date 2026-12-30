import React from "react";
import Link from "@docusaurus/Link";

import InlineLinks from "@site/src/components/InlineLinks";

import styles from "./Shelf.module.css";

/**
 * A short list of outside things we recommend (books, educators):
 * cover, title linking out, description, any facts, and the host the link goes
 * to, so the reader knows where they are being sent. Link opens outside
 * addresses in a new tab.
 *
 * Covers in static/img/books and static/img/educators are stored at the size
 * passed here, so the box is reserved before the image loads.
 *
 * `description` and the text of a fact may hold Markdown-style links
 * (src/components/InlineLinks.jsx). `facts` are label and text pairs.
 *
 * @param {object} props
 * @param {Array<{title: string, image: string, href: string, description: string, facts?: Array<[string, string]>}>} props.items
 * @param {number} props.width - cover width in px
 * @param {number} props.height - cover height in px
 */
export default function Shelf({ items, width, height }) {
  return (
    <ol className={styles.shelf}>
      {items.map((item) => (
        <li key={item.title} className={styles.item}>
          <img
            src={item.image}
            alt=""
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            className={styles.cover}
            style={{ aspectRatio: `${width} / ${height}` }}
          />
          <div>
            <h2 className={styles.title}>
              <Link to={item.href}>{item.title}</Link>
            </h2>
            <p className={styles.description}>
              <InlineLinks text={item.description} />
            </p>
            {item.facts?.map(([label, text]) => (
              <p key={label} className={styles.fact}>
                <strong>{label}:</strong> <InlineLinks text={text} />
              </p>
            ))}
            <p className={styles.host}>{new URL(item.href).hostname.replace(/^www\./, "")}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
