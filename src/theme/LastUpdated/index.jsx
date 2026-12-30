import React from "react";

import { formatDate } from "@site/src/data/guideFacts";

/**
 * "Last updated 29 Dec 2026", at the foot of a doc: the date written the way the
 * guide's facts and the field notes write it. The dev server only has a
 * placeholder date, and formatDate drops it.
 *
 * @param {{ lastUpdatedAt?: number }} props - milliseconds, from git
 */
export default function LastUpdated({ lastUpdatedAt }) {
  const date = formatDate(lastUpdatedAt);
  if (!date) return null;
  return (
    <span className="theme-last-updated">
      Last updated{" "}
      <b>
        <time dateTime={new Date(lastUpdatedAt).toISOString()} itemProp="dateModified">
          {date}
        </time>
      </b>
    </span>
  );
}
