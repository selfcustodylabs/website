import React, { Children, isValidElement, useState } from "react";
import clsx from "clsx";

import { readTable, textOf } from "./readTable";
import styles from "./WalletMatrix.module.css";

/*
 * The columns the comparison page's table must have, in order. The page stays a
 * Markdown table; this component only draws it. If a column is renamed or
 * moved, the build fails here rather than showing marks under the wrong name.
 */
const COLUMNS = [
  "Wallet",
  "Price",
  "Air-gapped",
  "Open source",
  "Secure element",
  "Your own dice entropy",
  "Best for",
];
const [NAME, PRICE, AIR, SOURCE, CHIP, DICE, BEST] = COLUMNS.keys();
const FEATURES = [AIR, SOURCE, CHIP, DICE];

/** What a cell says, as a mark: 2 yes, 1 partly or by another route, 0 no. */
const MARKS = [
  [/^(yes|on the device)\b/i, 2],
  [/^(partly|source visible|import only|vendor procedure)\b/i, 1],
  [/^(no|none)\b/i, 0],
];

function markOf(text, where) {
  const hit = MARKS.find(([pattern]) => pattern.test(text));
  if (!hit) {
    throw new Error(`[WalletMatrix] "${text}" (${where}) starts with no known answer; see MARKS`);
  }
  return hit[1];
}

/** The lowest dollar amount in a price: "$219 or $319" is 219. */
function dollars(text, where) {
  const m = text.match(/\$(\d+)/);
  if (!m) throw new Error(`[WalletMatrix] no dollar price in "${text}" (${where})`);
  return Number(m[1]);
}

const FILTERS = [
  ["Air-gapped", (d) => d.marks[AIR] === 2],
  ["Fully open source", (d) => d.marks[SOURCE] === 2],
  ["Secure element", (d) => d.marks[CHIP] === 2],
  ["Dice on the device", (d) => d.marks[DICE] === 2],
  ["$150 or less", (d) => d.price <= 150],
];

const MARK_CLASS = ["", "scl-mark--half", "scl-mark--yes"];

function parse(children) {
  const table = Children.toArray(children).find(
    (child) => isValidElement(child) && readTable(child.props.children).head.length > 0,
  );
  if (!table) throw new Error("[WalletMatrix] needs a Markdown table inside it");
  const { head, rows } = readTable(table.props.children);
  const labels = head.map((h) => textOf(h).trim());
  if (labels.join("|") !== COLUMNS.join("|")) {
    throw new Error(`[WalletMatrix] expected the columns ${COLUMNS.join(", ")}; got ${labels.join(", ")}`);
  }
  return rows.map((cells) => {
    const name = textOf(cells[NAME]).trim();
    return {
      name,
      cells,
      price: dollars(textOf(cells[PRICE]), name),
      marks: Object.fromEntries(
        FEATURES.map((c) => [c, markOf(textOf(cells[c]).trim(), `${name}, ${COLUMNS[c]}`)]),
      ),
      recommended: !/^not recommended/i.test(textOf(cells[BEST]).trim()),
    };
  });
}

/** What a column sorts by. Best marks come first, cheapest price first. */
const sortKey = (column) => (d) => {
  if (column === NAME) return d.name;
  if (column === PRICE) return d.price;
  return -d.marks[column];
};

function DeviceRow({ device }) {
  return (
    <tr role="row" className={clsx(!device.recommended && styles.no)}>
      <th role="rowheader" scope="row" className={styles.name}>
        {device.cells[NAME]}
      </th>
      <td role="cell" className={styles.price}>
        {device.cells[PRICE]}
      </td>
      {FEATURES.map((c) => (
        <td key={c} role="cell" className={styles.feature}>
          <span className={styles.answer}>
            <span className={clsx("scl-mark", MARK_CLASS[device.marks[c]])} aria-hidden="true" />
            <span>
              <span className={styles.label}>{COLUMNS[c]}</span>
              {device.cells[c]}
            </span>
          </span>
        </td>
      ))}
      <td role="cell" className={styles.best}>
        <span className={styles.label}>{COLUMNS[BEST]}</span>
        {device.cells[BEST]}
      </td>
    </tr>
  );
}

/**
 * The hardware wallet comparison: the page's own Markdown table with a mark in
 * front of every answer, headings that sort, and buttons that narrow it to the
 * devices with a feature. Devices we advise against are listed under their own
 * heading, always last. Complete without JavaScript.
 *
 * @param {{ children: React.ReactNode }} props - the Markdown table
 */
export default function WalletMatrix({ children }) {
  const devices = parse(children);
  const [active, setActive] = useState([]);
  const [sort, setSort] = useState(null);

  let shown = devices.filter((d) => active.every((f) => FILTERS[f][1](d)));
  if (sort) {
    const key = sortKey(sort.column);
    shown = [...shown].sort((a, b) => {
      const [x, y] = [key(a), key(b)];
      if (x === y) return 0;
      return (x > y ? 1 : -1) * sort.direction;
    });
  }
  const recommended = shown.filter((d) => d.recommended);
  const rest = shown.filter((d) => !d.recommended);

  const toggle = (f) => setActive((on) => (on.includes(f) ? on.filter((x) => x !== f) : [...on, f]));
  const sortBy = (column) =>
    setSort((s) => ({ column, direction: s?.column === column ? -s.direction : 1 }));
  const ariaSort = (column) => {
    if (sort?.column !== column) return undefined;
    return sort.direction > 0 ? "ascending" : "descending";
  };

  return (
    <div className={styles.matrix}>
      <div
        className="scl-filters"
        role="group"
        aria-label="Show only wallets with"
        data-pagefind-ignore="all"
      >
        {FILTERS.map(([label], f) => (
          <button key={label} type="button" aria-pressed={active.includes(f)} onClick={() => toggle(f)}>
            {label}
          </button>
        ))}
        <output aria-live="polite">
          {shown.length} of {devices.length} devices
        </output>
      </div>

      <table role="table" className={clsx("scl-table", styles.table)}>
        <thead role="rowgroup">
          <tr role="row">
            {COLUMNS.map((label, c) =>
              c === BEST ? (
                <th key={label} role="columnheader" scope="col">
                  {label}
                </th>
              ) : (
                <th key={label} role="columnheader" scope="col" aria-sort={ariaSort(c)}>
                  <button type="button" className="scl-sort" onClick={() => sortBy(c)}>
                    {c === DICE ? "Your own dice" : label}
                  </button>
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {recommended.map((d) => (
            <DeviceRow key={d.name} device={d} />
          ))}
          {rest.length > 0 ? (
            <tr role="row" className={styles.divider}>
              <th role="columnheader" scope="colgroup" colSpan={COLUMNS.length}>
                Not recommended
              </th>
            </tr>
          ) : null}
          {rest.map((d) => (
            <DeviceRow key={d.name} device={d} />
          ))}
          {shown.length === 0 ? (
            <tr role="row" className={styles.divider}>
              <td role="cell" colSpan={COLUMNS.length}>
                No device has all of these. Turn one off.
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <ul className={styles.key} data-pagefind-ignore="all">
        <li>
          <span className="scl-mark scl-mark--yes" aria-hidden="true" /> Yes
        </li>
        <li>
          <span className="scl-mark scl-mark--half" aria-hidden="true" /> Partly, or by restoring a seed
          you made
        </li>
        <li>
          <span className="scl-mark" aria-hidden="true" /> No
        </li>
      </ul>
    </div>
  );
}
