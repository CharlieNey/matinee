"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { EmptyState } from "@/components/EmptyState";
import { EntryHeatmap } from "@/components/EntryHeatmap";
import { Poster } from "@/components/Poster";
import {
  LotteryEntry,
  onLotteryLogChange,
  readLotteryLog,
} from "@/lib/entries";
import {
  allPrograms,
  isProgramVouched,
  programKey,
  programKindLabel,
} from "@/lib/programs";
import { recordByShow, recordLine } from "@/lib/record";
import { getShow } from "@/lib/shows";
import { useNow } from "@/lib/useNow";

/** The lottery record (Phase 14): the "I entered" log as a stats view —
 *  entries, wins and streak. No "saved vs face": the face values have no
 *  per-show source (QA 2026-12-01). Numbers stay quiet ink on paper;
 *  never a colored chip (DESIGN.md §6). */
export function RecordSection() {
  const now = useNow();
  const [log, setLog] = useState<LotteryEntry[]>([]);

  useEffect(() => {
    const sync = () => setLog(readLotteryLog());
    sync();
    return onLotteryLogChange(sync);
  }, []);

  if (log.length === 0) {
    return (
      <div className="pt-6">
        <EmptyState
          text="Lotteries you tap “I entered” on are counted here."
          actionLabel="See today's windows"
          actionHref="/rush"
        />
      </div>
    );
  }

  const programByKey = new Map(
    allPrograms().map((program) => [programKey(program), program]),
  );
  const wins = log.filter((e) => e.won);
  const recentWins = [...wins]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 12);

  const byShow = now ? recordByShow(log, now) : [];

  return (
    <div className="flex flex-col gap-8 pt-5">
      {now && <EntryHeatmap log={log} now={now} />}

      {byShow.length > 0 && (
        <section aria-labelledby="record-by-show">
          <h3
            id="record-by-show"
            className="font-heading text-[20px] font-bold leading-tight"
          >
            By show
          </h3>
          <p className="mt-1 text-caption text-ink-soft">
            Your own odds, from your &ldquo;I entered&rdquo; and &ldquo;I
            won&rdquo; taps on this device. Nothing is sent anywhere.
          </p>
          <div className="mt-2">
            {byShow.map((record) => (
              <Link
                key={record.slug}
                href={`/shows/${record.slug}`}
                className="block border-b border-line py-3 transition-opacity active:opacity-60"
              >
                <span className="block truncate text-body font-semibold">
                  {record.title}
                </span>
                <span className="mt-0.5 block text-caption text-ink-soft">
                  {recordLine(record)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {recentWins.length > 0 && (
        <section aria-labelledby="record-wins">
          <h3
            id="record-wins"
            className="flex items-baseline justify-between gap-3 font-heading text-[20px] font-bold leading-tight"
          >
            Wins
            <span className="font-sans text-caption font-normal text-ink-soft">
              {wins.length}
            </span>
          </h3>
          <div className="mt-2">
            {recentWins.map((entry) => {
              const program = programByKey.get(entry.key);
              const show = program ? getShow(program.showSlug) : undefined;
              if (!program || !show) return null;
              return (
                <Link
                  key={`${entry.key}-${entry.day}`}
                  href={`/shows/${show.slug}`}
                  className="flex items-center gap-3.5 border-b border-line py-3 transition-opacity active:opacity-60"
                >
                  <Poster
                    show={show}
                    shape="wide"
                    className="w-[88px] shrink-0 rounded-[3px]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body font-semibold">
                      {show.title}
                    </p>
                    <p className="mt-0.5 text-caption text-ink-soft">
                      {programKindLabel(program.kind)} · ${program.price}
                      {!isProgramVouched(program, now) && " · Unverified"} ·{" "}
                      {new Date(entry.at).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
