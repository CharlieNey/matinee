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
export function RecordTab() {
  const now = useNow();
  const [log, setLog] = useState<LotteryEntry[]>([]);

  useEffect(() => {
    const sync = () => setLog(readLotteryLog());
    sync();
    return onLotteryLogChange(sync);
  }, []);

  if (log.length === 0) {
    return (
      <div className="pt-10">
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
    <div className="flex flex-col gap-7 pb-8 pt-6">
      {now && <EntryHeatmap log={log} now={now} />}

      {byShow.length > 0 && (
        <section aria-labelledby="record-by-show">
          <p id="record-by-show" className="eyebrow">
            By show
          </p>
          <p className="mt-1 text-caption text-ink-soft">
            Your own odds, from your &ldquo;I entered&rdquo; and &ldquo;I
            won&rdquo; taps on this device. Nothing is sent anywhere.
          </p>
          <div className="mt-2.5 rounded-card bg-paper px-4">
            {byShow.map((record) => (
              <Link
                key={record.slug}
                href={`/shows/${record.slug}`}
                className="block border-t border-line py-3 first:border-t-0 transition-opacity active:opacity-60"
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
        <section>
          <p className="eyebrow">Wins · {wins.length}</p>
          <div className="mt-2.5 flex flex-col gap-2.5">
            {recentWins.map((entry) => {
              const program = programByKey.get(entry.key);
              const show = program ? getShow(program.showSlug) : undefined;
              if (!program || !show) return null;
              return (
                <Link
                  key={`${entry.key}-${entry.day}`}
                  href={`/shows/${show.slug}`}
                  className="flex items-center gap-3.5 rounded-card bg-paper p-3.5 transition-transform duration-150 active:scale-[0.99]"
                >
                  <Poster show={show} className="w-14 rounded-thumb" />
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
