import type { ReviewLabel } from "./tokens";

/** One step of the cycle: something to do, or a label that says where the pull request is. */
export type CycleStep =
  { action: string; labels?: never } | { labels: readonly ReviewLabel[]; action?: never };

/** Steps in order, each leading to the next. */
export interface CycleLane {
  title: string;
  steps: readonly CycleStep[];
  /** Where the last step leads. */
  then?: string;
}

/** The way every pull request goes, before the verdict. */
export const cycleStart: CycleLane = {
  title: "Every pull request",
  steps: [
    { action: "Build the issue" },
    { action: "Open a pull request" },
    { labels: ["review-in-progress"] },
  ],
  then: "The verdict decides which way it goes on.",
};

/** The two ways on from a verdict. */
export const cycleVerdicts: readonly CycleLane[] = [
  {
    title: "Nothing blocks",
    steps: [
      { labels: ["review-approved", "review-passed"] },
      { labels: ["completed"] },
      { action: "Merge" },
    ],
    then: "Completed: threads answered, CI green.",
  },
  {
    title: "Something must be fixed",
    steps: [
      { labels: ["review-rejected"] },
      { action: "Answer, fix, push" },
      { labels: ["review-addressed"] },
    ],
    then: "Then it is reviewed again.",
  },
];

/** The labels a review sets beside its verdict. */
export const cycleBeside: readonly { label: ReviewLabel; meaning: string }[] = [
  { label: "review-opsec-ok", meaning: "No hole found" },
  { label: "review-opsec-issue", meaning: "Blocks the merge" },
  { label: "low-risk-ai-mergeable", meaning: "An agent may merge" },
  { label: "human-should-merge-this", meaning: "A person decides" },
];
