import React from "react";
import Link from "@docusaurus/Link";
import clsx from "clsx";

import { formatDate } from "@site/src/data/guideFacts";
import styles from "./landing.module.css";

/**
 * Field notes as a dated list: date, then the title and its description.
 * Used by /notes/ and by the homepage.
 *
 * @param {object} props
 * @param {{ permalink: string, title: string, description: string, date: string }[]} props.notes
 */
export default function NotesTable({ notes }) {
  return (
    <div className="scl-tw">
      <table role="table" className={clsx("scl-table scl-table--links", styles.notes)}>
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">
              Date
            </th>
            <th role="columnheader" scope="col">
              Note
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {notes.map((note) => (
            <tr key={note.permalink} role="row">
              <td role="cell">
                <time dateTime={note.date}>{formatDate(note.date)}</time>
              </td>
              <th role="rowheader" scope="row" className="scl-rowname">
                <Link to={note.permalink} className="scl-link">
                  {note.title}
                </Link>
                <span className={styles.noteText}>{note.description}</span>
              </th>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
