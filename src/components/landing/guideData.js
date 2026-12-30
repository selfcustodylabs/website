/**
 * What the guide tables say about a guide beyond its siteIndex entry, read from
 * data the guide's own pages keep (progressData and the `guide:` frontmatter).
 */
import { getProgressData } from "@site/src/data/progressData";

/** Page count of a guide that runs over several pages, on its first page; else null. */
export function pageCount(permalink) {
  const progress = getProgressData(permalink);
  return progress?.current === 1 ? progress.total : null;
}

const LEVELS = {
  beginner: 1,
  "beginner to intermediate": 2,
  intermediate: 2,
  "intermediate to advanced": 3,
  advanced: 3,
};

/**
 * The hardest skill a guide names, 1 to 3. Throws on a level it does not know,
 * so a typo in the frontmatter fails the build instead of showing no marks.
 */
export function skillOf(level) {
  const skill = LEVELS[String(level).toLowerCase()];
  if (!skill) throw new Error(`[guides] unknown guide level "${level}"`);
  return skill;
}

/** The middle of a guide's `time` fact in minutes, to sort by: "2-4 hours" is 180. */
export function minutesOf(time) {
  const m = String(time).match(/(\d+)(?:-(\d+))?\s*(hour|minute)/);
  if (!m) throw new Error(`[guides] no hours or minutes in the time "${time}"`);
  const middle = (Number(m[1]) + Number(m[2] ?? m[1])) / 2;
  return m[3] === "hour" ? middle * 60 : middle;
}
