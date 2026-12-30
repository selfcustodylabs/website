import React, { useEffect, useRef, useState } from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";

import donation from "@site/src/data/donation.json";
import styles from "./DonationAddress.module.css";

/** Copies the address; if the browser refuses, selects it so the reader can. */
function CopyButton({ target }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(donation.address);
      setCopied(true);
    } catch {
      window.getSelection().selectAllChildren(target.current);
    }
  };

  return (
    <button type="button" className="scl-btn scl-btn--hot" onClick={copy}>
      <span aria-live="polite">{copied ? "Copied" : "Copy address"}</span>
    </button>
  );
}

/**
 * The donation address on /donate/: the whole address on one line, whatever the
 * width of the screen, so it can be checked by eye against the signed statement,
 * with its facts and the QR code under it.
 *
 * The address comes only from src/data/donation.json. The QR is a committed
 * file generated from the same JSON by scripts/generate-donate-qr.py, and
 * `npm run check` fails if the QR or the signed statement names another one.
 */
export default function DonationAddress() {
  const address = useRef(null);
  const fpr = donation.pgpFingerprint.match(/.{4}/g).join(" ");
  return (
    <div className={styles.donation}>
      <div className={styles.line}>
        <p className={styles.label}>Bitcoin address</p>
        <code ref={address} className={styles.address}>
          {donation.address}
        </code>
      </div>
      <div className={styles.words}>
        <CopyButton target={address} />
        <dl className={styles.facts}>
          <div className={styles.fact}>
            <dt>Network</dt>
            <dd>Bitcoin, on-chain only</dd>
          </div>
          <div className={styles.fact}>
            <dt>Signed statement</dt>
            <dd>
              <a href={useBaseUrl("/donate.txt.asc")}>donate.txt.asc</a>
            </dd>
          </div>
          <div className={styles.fact}>
            <dt>Key</dt>
            <dd className={styles.mono}>{fpr}</dd>
          </div>
        </dl>
      </div>
      <img
        className={styles.qr}
        src={useBaseUrl("/img/donate-qr.svg")}
        width="246"
        height="246"
        alt={`QR code for the payment link bitcoin:${donation.address}.`}
      />
    </div>
  );
}
