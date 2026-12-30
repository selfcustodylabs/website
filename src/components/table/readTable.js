import { Children, isValidElement } from "react";

/** The text of a React node, tags dropped: what a cell says. */
export function textOf(node) {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement(node) ? textOf(node.props.children) : "";
}

const elements = (node, type) =>
  Children.toArray(node).filter((child) => isValidElement(child) && (!type || child.type === type));

/** The content of every cell of a <tr>, as React nodes. */
const cellsOf = (row) => elements(row.props.children).map((cell) => cell.props.children ?? null);

/**
 * What a Markdown table holds, from the children MDX gives its `table`
 * component. The docs keep their tables in Markdown, so the .md mirrors and
 * llms-full.txt carry them as they are; the components that draw them read the
 * same cells.
 *
 * @param {React.ReactNode} children - a <thead> and a <tbody>
 * @returns {{ head: React.ReactNode[], rows: React.ReactNode[][] }}
 */
export function readTable(children) {
  const headRow = elements(children, "thead").flatMap((part) => elements(part.props.children, "tr"))[0];
  const bodyRows = elements(children, "tbody").flatMap((part) => elements(part.props.children, "tr"));
  return { head: headRow ? cellsOf(headRow) : [], rows: bodyRows.map(cellsOf) };
}
