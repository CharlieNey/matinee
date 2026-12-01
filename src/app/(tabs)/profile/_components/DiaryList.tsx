"use client";

import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { Poster } from "@/components/Poster";
import { ShareButton } from "@/components/ShareButton";
import { useToast } from "@/components/Toast";
import { SENTIMENT_LABELS } from "@/lib/persistence";
import { renderStubCard, shareImage } from "@/lib/shareCards";
import { DiaryEntry, useApp } from "@/lib/store";

function performanceDate(date: string): Date {
  return new Date(`${date}T12:00:00`);
}

/** How the show landed, on the entry's date line: praise in gilt ink (gold
 *  stays praise-only), the rest quiet. Words only, no icons. */
function SentimentNote({
  sentiment,
}: {
  sentiment: DiaryEntry["sentiment"];
}) {
  return (
    <span
      className={`font-semibold ${
        sentiment === "recommend" ? "text-gold-ink" : "text-ink-soft"
      }`}
    >
      {SENTIMENT_LABELS[sentiment]}
    </span>
  );
}

/** One diary entry with its actions (share, edit, delete with undo). */
function DiaryEntryRow({ entry }: { entry: DiaryEntry }) {
  const toast = useToast();
  const { removeDiaryEntry, restoreDiaryEntry } = useApp();

  // Phase 11: the stub as a share image, rendered on-device.
  const handleShare = async () => {
    const blob = await renderStubCard({
      show: entry.show,
      sentimentLine: SENTIMENT_LABELS[entry.sentiment],
      thoughts: entry.visibility === "public" ? entry.thoughts : null,
      date: performanceDate(entry.performanceDate),
    });
    const result = await shareImage(
      blob,
      `matinee-stub-${entry.show.slug}.png`,
      entry.show.title,
    );
    toast({
      message: result === "shared" ? "Shared!" : "Image downloaded",
    });
  };

  const word =
    "underline underline-offset-4 transition-opacity active:opacity-60";
  const when = performanceDate(entry.performanceDate).toLocaleDateString(
    "en-US",
    { month: "long", day: "numeric", year: "numeric" },
  );

  return (
    // One diary entry, printed on the page: no card, no icons. What you saw
    // and how it landed, then your words, photo and tags, then what only a
    // ticket keeps (your seat, your private note), then the actions.
    <article className="border-b border-line py-5">
      <Link
        href={`/shows/${entry.show.slug}`}
        className="flex items-center gap-3.5 transition-opacity duration-150 active:opacity-70 web:gap-5"
      >
        <Poster
          show={entry.show}
          shape="wide"
          className="w-[120px] shrink-0 rounded-[3px] web:w-[160px]"
          sizes="(min-width: 768px) 160px, 120px"
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-balance font-heading text-[20px] font-bold leading-tight">
            {entry.show.title}
          </h3>
          <p className="mt-1 text-caption text-ink-soft">
            {when} · <SentimentNote sentiment={entry.sentiment} />
          </p>
        </div>
      </Link>
      {entry.visibility === "public" && entry.thoughts && (
        <p className="mt-4 text-body italic text-ink">“{entry.thoughts}”</p>
      )}
      {entry.photo && (
        // data: URL from the log flow — next/image can't optimize it
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={entry.photo}
          alt={`Your photo from ${entry.show.title}`}
          className="mt-4 aspect-[3/4] w-full max-w-[220px] rounded-[3px] object-cover"
        />
      )}
      {entry.tags.length > 0 && (
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-caption text-ink-soft">
          {entry.tags.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </p>
      )}
      <p className="mt-3 text-caption text-ink-soft">
        {entry.seat ? <>Seat · {entry.seat}</> : "Seat not recorded"}
      </p>
      {entry.note && (
        <p className="mt-1 text-caption text-ink-faint">
          <span className="font-medium">Only you</span> · {entry.note}
        </p>
      )}
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-caption font-semibold text-ink">
        <ShareButton variant="word" label="Share as image" onShare={handleShare} />
        <Link
          href={`/log/${entry.show.slug}?entry=${encodeURIComponent(entry.id)}`}
          className={word}
        >
          Edit
        </Link>
        <button
          type="button"
          onClick={() => {
            const removed = removeDiaryEntry(entry.id);
            if (!removed) return;
            toast({
              message: `${entry.show.title} removed`,
              action: {
                label: "Undo",
                onClick: () => restoreDiaryEntry(removed),
              },
            });
          }}
          className={word}
        >
          Delete
        </button>
      </p>
    </article>
  );
}

/** The diary: every logged show, the latest performance first. */
export function DiaryList() {
  const { diary } = useApp();

  if (diary.length === 0) {
    return (
      <div className="pt-6">
        <EmptyState
          text="Shows you log will appear here."
          actionLabel="Find a show"
          actionHref="/"
        />
      </div>
    );
  }

  // The editable performance day, not publish time, determines diary order.
  const sorted = [...diary].sort(
    (a, b) =>
      b.performanceDate.localeCompare(a.performanceDate) ||
      b.loggedAt.localeCompare(a.loggedAt),
  );

  return (
    <div>
      {sorted.map((entry) => (
        <DiaryEntryRow key={entry.id} entry={entry} />
      ))}
    </div>
  );
}
