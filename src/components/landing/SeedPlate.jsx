import React, { useEffect, useRef, useState } from "react";
import clsx from "clsx";

import styles from "./SeedPlate.module.css";

/**
 * The first rows of the worked example on /docs/learn/keys/random/: 11 bits and
 * the word they make.
 */
const EXAMPLE = [
  ["10111000101", "reward"],
  ["11011100100", "symptom"],
  ["10111100111", "rude"],
];
const ROWS = 8;
/** One roll that gives the last example row: 1 to 3 is a 0, 4 to 6 is a 1. */
const EXAMPLE_DICE = [5, 2, 4, 6, 4, 5, 1, 3, 6, 4, 5];

const PIPS = {
  1: [[12, 11.2]],
  2: [[7, 6.2], [17, 16.2]],
  3: [[6.6, 5.8], [12, 11.2], [17.4, 16.6]],
  4: [[7, 6.2], [17, 6.2], [7, 16.2], [17, 16.2]],
  5: [[6.6, 5.8], [17.4, 5.8], [12, 11.2], [6.6, 16.6], [17.4, 16.6]],
  6: [[7, 5.2], [17, 5.2], [7, 11.2], [17, 11.2], [7, 17.2], [17, 17.2]],
};

function Die({ face }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect width="24" height="24" rx="4.5" fill="#1d3fc4" />
      <rect x="1.2" y="1" width="21.6" height="20" rx="3.6" fill="#3c63f0" />
      {PIPS[face].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill="#fff" />
      ))}
    </svg>
  );
}

/** A fair die from the browser's own generator; 252 to 255 are thrown away so no face is favoured. */
function rollDie() {
  const byte = new Uint8Array(1);
  do crypto.getRandomValues(byte);
  while (byte[0] >= 252);
  return 1 + (byte[0] % 6);
}

const rollAll = () => Array.from({ length: 11 }, rollDie);
const bitsOf = (dice) => dice.map((face) => (face > 3 ? "1" : "0")).join("");

/** Eleven things in groups of 4, 4 and 3, as the guide says to write the bits. */
function grouped(items) {
  return items.flatMap((item, i) =>
    i === 4 || i === 8 ? [<span key={`gap-${i}`} className={styles.gap} />, item] : [item],
  );
}

/**
 * The homepage's plate: roll eleven dice and they punch one row of holes, which
 * is one word of a seed. It shows what the site teaches before a word of it is
 * read. A demonstration only, and the caption says so: a seed must never come
 * from a browser. The full word list loads on the first roll, not with the page.
 */
export default function SeedPlate() {
  const [rows, setRows] = useState(EXAMPLE);
  const [dice, setDice] = useState(EXAMPLE_DICE);
  const [punched, setPunched] = useState(-1);
  const [busy, setBusy] = useState(false);
  const timer = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);

  const roll = async () => {
    if (busy) return;
    setBusy(true);
    const { default: words } = await import("@site/src/data/bip39English.json");
    const result = rollAll();

    const land = () => {
      const bits = bitsOf(result);
      const row = [bits, words[parseInt(bits, 2)]];
      const next = rows.length >= ROWS ? [row] : [...rows, row];
      setDice(result);
      setRows(next);
      setPunched(next.length - 1);
      setBusy(false);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      land();
      return;
    }
    // The dice settle from left to right, then the row is punched.
    let settled = 0;
    timer.current = setInterval(() => {
      settled += 1;
      if (settled > 11) {
        clearInterval(timer.current);
        land();
      } else {
        setDice(result.map((face, i) => (i < settled - 1 ? face : rollDie())));
      }
    }, 55);
  };

  const [bits, word] = rows.at(-1);

  return (
    <div className={styles.rig}>
      <div className={styles.tray} aria-hidden="true">
        <div className={styles.row}>
          <span />
          {grouped(dice.map((face, i) => <Die key={i} face={face} />))}
          <span className={styles.say}>Each die sits over its own hole</span>
        </div>
      </div>
      <div className={styles.steel} aria-hidden="true">
        {Array.from({ length: ROWS }, (_, r) => {
          const [holes, stamped] = rows[r] ?? ["0".repeat(11), ""];
          return (
            <div key={r} className={clsx(styles.row, r === punched && styles.now)}>
              <span className={styles.number}>{r + 1}</span>
              {grouped(
                [...holes].map((bit, i) => (
                  <i key={i} className={clsx(styles.hole, bit === "1" && styles.on)} />
                )),
              )}
              <span className={styles.word}>{stamped}</span>
            </div>
          );
        })}
      </div>
      <div className={styles.under}>
        <button type="button" className="scl-btn scl-btn--hot" onClick={roll} aria-disabled={busy}>
          Roll the dice
        </button>
        <p>
          <output aria-live="polite">
            {bits.slice(0, 4)} {bits.slice(4, 8)} {bits.slice(8)} is {parseInt(bits, 2)}: {word}.
          </output>
          A 4, 5 or 6 punches a hole. Eleven dice fill one row and make one word. This is a
          demonstration: never use a seed made in a browser.
        </p>
      </div>
    </div>
  );
}
