import React, { useState } from "react";
import Link from "@docusaurus/Link";
import clsx from "clsx";

import { formatDate } from "@site/src/data/guideFacts";
import { minutesOf, pageCount, skillOf } from "./guideData";
import styles from "./GuideTable.module.css";

/** Skill as three marks and the guide's own words for it. */
function Skill({ level }) {
  const skill = skillOf(level);
  return (
    <span className={styles.skill}>
      <span className={styles.marks} aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span key={n} className={clsx("scl-mark", n <= skill && "scl-mark--yes")} />
        ))}
      </span>
      {level}
    </span>
  );
}

const COLUMNS = [
  ["Guide", (g) => g.name.toLowerCase()],
  ["Subject", (g) => g.groupOrder],
  ["Time", (g) => minutesOf(g.guide.time)],
  ["Skill", (g) => skillOf(g.guide.level)],
];

/**
 * Every guide in one table (the homepage): sort by any heading, or show one
 * subject. Complete and in reading order without JavaScript.
 *
 * @param {object} props
 * @param {Array<object>} props.groups - from groupGuides()
 */
export default function GuideTable({ groups }) {
  const [subject, setSubject] = useState(null);
  const [sort, setSort] = useState({ column: 1, direction: 1 });

  const all = groups.flatMap((group, i) =>
    group.guides.map((g) => ({ ...g, group: group.id, subject: group.short, groupOrder: i })),
  );
  const key = COLUMNS[sort.column][1];
  const shown = all
    .filter((g) => !subject || g.group === subject)
    .sort((a, b) => {
      const [x, y] = [key(a), key(b)];
      if (x === y) return a.order - b.order;
      return (x > y ? 1 : -1) * sort.direction;
    });

  const sortBy = (column) =>
    setSort((s) => ({ column, direction: s.column === column ? -s.direction : 1 }));

  return (
    <>
      <div className="scl-filters" role="group" aria-label="Show one subject">
        {[{ id: null, short: "All" }, ...groups].map((g) => (
          <button
            key={g.short}
            type="button"
            aria-pressed={subject === g.id}
            onClick={() => setSubject(g.id)}
          >
            {g.short}
          </button>
        ))}
        <output aria-live="polite">
          {shown.length} of {all.length} guides
        </output>
      </div>
      <div className="scl-tw">
        <table role="table" className={clsx("scl-table scl-table--links", styles.table)}>
          <thead role="rowgroup">
            <tr role="row">
              {COLUMNS.map(([label], c) => (
                <th
                  key={label}
                  role="columnheader"
                  scope="col"
                  aria-sort={
                    sort.column === c ? (sort.direction > 0 ? "ascending" : "descending") : undefined
                  }
                >
                  <button type="button" className="scl-sort" onClick={() => sortBy(c)}>
                    {label}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {shown.map((g) => (
              <tr key={g.permalink} role="row">
                <th role="rowheader" scope="row" className="scl-rowname">
                  <Link to={g.permalink} className="scl-link">
                    {g.name}
                  </Link>
                </th>
                <td role="cell" data-label="Subject">
                  {g.subject}
                </td>
                <td role="cell" data-label="Time">
                  {g.guide.time}
                </td>
                <td role="cell" data-label="Skill">
                  <Skill level={g.guide.level} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** A fact the guide does not state. Never fill in a guess (a missing cost is not "Free"). */
const NOT_STATED = "Not stated";

/**
 * One group of /guides/: each guide with what it does, then what it takes.
 *
 * @param {{ guides: Array<object>, label: string }} props
 */
export function GuideGroupTable({ guides, label }) {
  return (
    <div className="scl-tw">
      <table role="table" aria-label={label} className={clsx("scl-table scl-table--links", styles.group)}>
        <thead role="rowgroup">
          <tr role="row">
            {["Guide", "Time", "Cost", "Skill", "Last change"].map((h) => (
              <th key={h} role="columnheader" scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {guides.map((g) => {
            const pages = pageCount(g.permalink);
            return (
              <tr key={g.permalink} role="row">
                <th role="rowheader" scope="row" className="scl-rowname">
                  <Link to={g.permalink} className="scl-link">
                    {g.name}
                  </Link>
                  <span className={styles.brief}>
                    {g.brief}
                    {pages ? ` ${pages} pages.` : null}
                  </span>
                </th>
                <td role="cell" data-label="Time">
                  {g.guide.time}
                </td>
                <td role="cell" data-label="Cost">
                  {g.guide.cost ?? NOT_STATED}
                </td>
                <td role="cell" data-label="Skill">
                  <Skill level={g.guide.level} />
                </td>
                <td role="cell" data-label="Last change">
                  {formatDate(g.updated) ?? NOT_STATED}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
