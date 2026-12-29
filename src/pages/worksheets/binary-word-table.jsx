import React from "react";

import Worksheet from "@site/src/components/worksheet/Worksheet";
import styles from "@site/src/components/worksheet/worksheet.module.css";
import words from "@site/src/data/bip39English.json";

/** n as binary digits, padded with zeros to the given width. */
const bits = (n, width) => n.toString(2).padStart(width, "0");
const range = (n) => Array.from({ length: n }, (_, i) => i);

/**
 * The BIP39 English list by its binary digits, split 4, 4 and 3 as the guide
 * writes them: a block per first four, a line per next four, a column per last
 * three. The small number is the word's BIP39 number, counted from 0.
 */
export default function BinaryWordTable() {
  return (
    <Worksheet slug="binary-word-table">
      <p className={styles.note}>
        Example: for 1011 1000 101, find block 1011, line 1000, column 101. The word is
        &ldquo;reward&rdquo;. The small number, 1477, is the same 11 digits in decimal, counted
        from 0. Put a ruler under the line, and look every row up twice.
      </p>
      {range(16).map((block) => (
        <section key={block} className={styles.wordBlock}>
          <h2 className={styles.wordBlockHead}>
            {bits(block, 4)}
            <span className={styles.wordRange}>
              {words[block * 128]} to {words[block * 128 + 127]}
            </span>
          </h2>
          <table className={`${styles.grid} ${styles.words}`}>
            <thead>
              <tr>
                <th scope="col">{bits(block, 4)}</th>
                {range(8).map((col) => (
                  <th key={col} scope="col">
                    {bits(col, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {range(16).map((line) => (
                <tr key={line}>
                  <th scope="row">{bits(line, 4)}</th>
                  {range(8).map((col) => {
                    const n = block * 128 + line * 8 + col;
                    return (
                      <td key={col}>
                        <span className={styles.wordCell}>
                          {words[n]} <span className={styles.wordNo}>{n}</span>
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </Worksheet>
  );
}
