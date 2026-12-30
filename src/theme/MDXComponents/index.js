import MDXComponents from "@theme-original/MDXComponents";

import GuideFacts from "@site/src/components/GuideFacts";
import WalletMatrix from "@site/src/components/table/WalletMatrix";
import Table from "./Table";

/**
 * Components available in every doc without an import. Keep this list short:
 * each entry needs matching handling in plugins/llms-txt (rendered as text,
 * unwrapped, or dropped), or assertClean() fails the build. `table` is what
 * Markdown tables turn into, so it needs none.
 */
export default {
  ...MDXComponents,
  table: Table,
  GuideFacts,
  WalletMatrix,
};
