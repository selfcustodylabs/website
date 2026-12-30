/**
 * Code highlighting for the steel-plate palette (src/css/tokens.css): commands
 * and functions in the dice's blue, keywords in light orange, strings in pale
 * green, comments in grey. Numbers stay in the text colour, so 256 bits look the
 * same in a command as in its output. Every colour clears 4.5:1 on the code
 * background.
 */
export const prismPlate = {
  plain: { color: "#f3f2ed", backgroundColor: "#16181a" },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: { color: "#9aa1a5", fontStyle: "normal" },
    },
    { types: ["punctuation"], style: { color: "#a9afb2" } },
    { types: ["keyword", "atrule", "selector", "important"], style: { color: "#ff9a4d" } },
    {
      types: ["boolean", "constant", "symbol", "property", "tag"],
      style: { color: "#ffb983" },
    },
    { types: ["string", "char", "attr-value", "inserted", "url"], style: { color: "#b9dcb4" } },
    { types: ["function", "class-name", "builtin", "attr-name"], style: { color: "#9db4ff" } },
    { types: ["operator", "entity", "variable"], style: { color: "#d2d4d3" } },
    { types: ["regex", "deleted"], style: { color: "#ff9c8a" } },
  ],
};
