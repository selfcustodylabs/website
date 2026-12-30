/**
 * The groups /guides/ is divided into, and the subjects the homepage's guide
 * table filters by. Every doc with a `guide:` facts block falls in the first
 * group whose prefix it matches. A guide that matches none fails the build: add
 * it to a group rather than letting it fall off the page.
 */
const GROUPS = [
  {
    id: "keys",
    label: "Keys, wallets and backups",
    short: "Keys and wallets",
    description:
      "Make the seed, put it on a device, and prove the backup restores before any bitcoin goes on it.",
    prefixes: ["/docs/learn/keys/", "/docs/wallet-setup/", "/docs/learn/wallets/"],
  },
  {
    id: "privacy",
    label: "Privacy",
    short: "Privacy",
    description: "Coin control, CoinJoin and PayJoin: keeping your payment history your own.",
    prefixes: ["/docs/learn/privacy/"],
  },
  {
    id: "hardware",
    label: "Hardware and firmware",
    short: "Hardware and firmware",
    description:
      "Build a signing device, set up a computer that does nothing but bitcoin, and replace a laptop's BIOS.",
    prefixes: ["/docs/seedsigner/", "/docs/advanced/", "/docs/libreboot/", "/docs/coreboot/"],
  },
  {
    id: "node",
    label: "Your own node",
    short: "Node",
    description: "Bitcoin Core, an Electrum server and Tor, on a Raspberry Pi or an old PC.",
    prefixes: ["/docs/bitcoin-node/"],
  },
  {
    id: "projects",
    label: "Side projects",
    short: "Side projects",
    description: "A Nostr signing device built from a $10-15 board.",
    prefixes: ["/docs/nostr-signing-device/"],
  },
];

/**
 * @param {Array<object>} guides - siteIndex entries with a `guide` block, in reading order
 * @returns {Array<object>} the groups that have guides, each with its `guides`
 */
export function groupGuides(guides) {
  const groups = GROUPS.map((g) => ({ ...g, guides: [] }));
  for (const guide of guides) {
    const group = groups.find((g) => g.prefixes.some((p) => guide.permalink.startsWith(p)));
    if (!group) {
      throw new Error(`[guides] ${guide.permalink} has guide facts but no group in guideGroups.js`);
    }
    group.guides.push(guide);
  }
  return groups.filter((g) => g.guides.length > 0);
}
