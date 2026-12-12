import { Bug, Lightbulb, ThumbsDown, ThumbsUp } from "lucide-react";
import type { FeedbackPageCopy } from "../lib/copy";

export type FeedbackCategory = "feature" | "bug";

export type FeedbackAuthor = {
  avatarUrl: string;
  githubId: string;
  htmlUrl: string;
  login: string;
  name: string;
};

export type FeedbackItem = {
  attachmentCount: number;
  author: FeedbackAuthor;
  category: FeedbackCategory;
  createdAt: string;
  description: string;
  downvotes: number;
  id: string;
  messageCount: number;
  score: number;
  status: "open" | "promoted" | "closed";
  title: string;
  updatedAt: string;
  upvotes: number;
  userVote: -1 | 0 | 1;
};

type ItemProps = {
  copy: FeedbackPageCopy;
  item: FeedbackItem;
};

export function FeedbackUnavailable({ copy, retry }: { copy: FeedbackPageCopy; retry: () => void }) {
  return (
    <div className="grid min-h-64 place-content-center justify-items-center gap-4">
      <p className="feedback-heading" role="alert">{copy.loadFailed}</p>
      <button type="button" className="n-btn" onClick={retry}>{copy.retry}</button>
    </div>
  );
}

export function FeedbackMeta({ copy, item, date }: ItemProps & { date: string }) {
  const Icon = item.category === "feature" ? Lightbulb : Bug;
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-1.5 font-medium text-accent">
        <Icon size={16} aria-hidden="true" />
        {copy.categories[item.category]}
      </span>
      <span className="rounded bg-secondary px-2 py-0.5 text-xs">{copy.status[item.status]}</span>
      <time dateTime={item.updatedAt}>{date}</time>
    </div>
  );
}

type VoteProps = ItemProps & {
  pending: boolean;
  onVote: (value: -1 | 1) => void;
  vertical?: boolean;
};

export function FeedbackVotes({ copy, item, pending, onVote, vertical }: VoteProps) {
  const button = (value: -1 | 1) => {
    const Icon = value === 1 ? ThumbsUp : ThumbsDown;
    return (
      <button
        type="button"
        aria-label={value === 1 ? copy.voteUpAria : copy.voteDownAria}
        aria-pressed={item.userVote === value}
        onClick={() => onVote(value)}
        disabled={pending}
        className="grid size-9 place-items-center rounded-md border text-muted-foreground transition-colors hover:border-accent hover:text-accent aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-foreground disabled:opacity-60"
      >
        <Icon size={16} aria-hidden="true" />
      </button>
    );
  };

  return (
    <div className={`flex items-center gap-2 ${vertical ? "md:flex-col" : ""}`}>
      {button(1)}
      <span className="min-w-8 text-center text-lg font-medium tabular-nums">{item.score}</span>
      {button(-1)}
    </div>
  );
}
