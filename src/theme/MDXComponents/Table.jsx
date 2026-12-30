import React, { Children, isValidElement } from "react";
import clsx from "clsx";

import { readTable, textOf } from "@site/src/components/table/readTable";

/** Narrower than this many characters in all, a table fits a phone as a grid. */
const COMPACT_CHARS = 38;

/** The bit a cell holds: "0", "1", or "" for one that is not known yet (blank or a dash). */
const bitOf = (cell) => textOf(cell).trim().replace(/^[–-]$/, "");

/** A grid of single bits, as the dice guide has: at least 11 columns of bits. */
function isBitGrid({ head, rows }) {
  if (head.length < 12) return false;
  return rows.every((row) => row.slice(1, 12).every((cell) => /^[01]?$/.test(bitOf(cell))));
}

/** Is every value of a column a string of bits (blanks and dashes aside)? */
function isBitColumn(cells) {
  const values = cells.map((cell) => textOf(cell).trim()).filter((text) => !/^[–-]?$/.test(text));
  return values.length > 0 && values.every((text) => /^[01]+$/.test(text));
}

/** Is a cell one link and nothing else? */
function isLink(cell) {
  const [only, ...rest] = Children.toArray(cell);
  return rest.length === 0 && isValidElement(only) && Boolean(only.props.href);
}

function BitGrid({ head, rows }) {
  // Blank headings over the bits say nothing: one heading spans them instead.
  const blank = head.slice(1, 12).every((h) => textOf(h).trim() === "");
  return (
    <div className="scl-tw scl-tw--plate" role="region" aria-label="Grid of bits" tabIndex={0}>
      <table className="scl-plate">
        <thead>
          <tr>
            <th scope="col">{head[0]}</th>
            {blank ? (
              <th scope="colgroup" colSpan={11}>
                11 bits to a row
              </th>
            ) : (
              head.slice(1, 12).map((h, i) => (
                <th key={i} scope="col">
                  {h}
                </th>
              ))
            )}
            {head.slice(12).map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              <td>{row[0]}</td>
              {row.slice(1, 12).map((cell, c) => {
                const bit = bitOf(cell);
                return (
                  <td key={c}>
                    <i data-bit={bit} data-worked={isValidElement(cell) || undefined}>
                      {bit && cell}
                    </i>
                  </td>
                );
              })}
              {row.slice(12).map((cell, c) => (
                <td key={c}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Every Markdown table in the docs and notes (see src/css/tables.css for the
 * three forms). The explicit roles keep it a table for screen readers on
 * phones, where CSS lays the rows out as blocks.
 *
 * @param {{ children: React.ReactNode }} props - from MDX
 */
export default function Table({ children }) {
  const table = readTable(children);
  if (isBitGrid(table)) return <BitGrid {...table} />;

  const { head, rows } = table;
  const labels = head.map((h) => textOf(h).trim());
  const widest = labels.map((label, c) =>
    Math.max(label.length, ...rows.map((row) => textOf(row[c]).trim().length)),
  );
  const bits = head.map((_, c) => isBitColumn(rows.map((row) => row[c])));
  const links = rows.length > 0 && rows.every((row) => isLink(row[0]));
  const compact = widest.reduce((sum, n) => sum + n, 0) <= COMPACT_CHARS;

  return (
    <div className="scl-tw">
      <table
        role="table"
        className={clsx(
          "scl-table",
          compact && "scl-table--compact",
          !compact && head.length === 2 && "scl-table--pairs",
          links && "scl-table--links",
        )}
      >
        <thead role="rowgroup">
          <tr role="row">
            {head.map((h, c) => (
              <th key={c} role="columnheader" scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((row, r) => (
            <tr key={r} role="row">
              {row.map((cell, c) => (
                <td
                  key={c}
                  role="cell"
                  className={links && c === 0 ? "scl-rowname" : undefined}
                  data-label={labels[c] || undefined}
                  data-bits={bits[c] ? textOf(cell).trim() : undefined}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
