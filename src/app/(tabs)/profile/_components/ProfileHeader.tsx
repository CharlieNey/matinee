"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShareButton } from "@/components/ShareButton";
import { useToast } from "@/components/Toast";
import {
  LotteryEntry,
  onLotteryLogChange,
  readLotteryLog,
} from "@/lib/entries";
import { etDayKey } from "@/lib/programs";
import { encodeSharedProfile } from "@/lib/shareProfile";
import { useApp } from "@/lib/store";
import { useNow } from "@/lib/useNow";

/** Consecutive ET days with at least one entry, ending today or yesterday. */
function entryStreak(log: LotteryEntry[], now: Date): number {
  const days = new Set(log.map((e) => e.day));
  const cursor = new Date(now);
  if (!days.has(etDayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(etDayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/**
 * The top of the profile, set like the top of a programme page: your name as
 * the page title, your line about yourself, one caption line of what there
 * is (each count jumps to its section), and a row of word actions. No card,
 * no avatar, no icons.
 */
export function ProfileHeader({
  onEdit,
  onSettings,
}: {
  onEdit: () => void;
  onSettings: () => void;
}) {
  const { profile, diary, attended, follows } = useApp();
  const toast = useToast();
  const now = useNow();

  // The identity card is a live theater record, never social-proof theater.
  const [log, setLog] = useState<LotteryEntry[]>([]);
  useEffect(() => {
    const sync = () => setLog(readLotteryLog());
    sync();
    return onLotteryLogChange(sync);
  }, []);
  // No "saved" total: it was measured against face values with no source.
  const wins = log.filter((entry) => entry.won);
  const streak = now ? entryStreak(log, now) : 0;
  const hasRecap = attended.length > 0 || log.length > 0;

  // Phase 11: the whole diary travels inside the link — no backend, no
  // account. Photos and private words are stripped before encoding.
  const shareProfile = async () => {
    try {
      const fragment = await encodeSharedProfile({
        v: 1,
        name: profile.name,
        handle: profile.handle,
        bio: profile.bio,
        diary: diary.map((entry) => ({
          slug: entry.show.slug,
          performanceDate: entry.performanceDate,
          sentiment: entry.sentiment,
          thoughts: entry.visibility === "public" ? entry.thoughts : null,
          tags: entry.visibility === "public" ? entry.tags : [],
        })),
      });
      const url = `${window.location.origin}/p#${fragment}`;
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({
            title: profile.name ? `${profile.name} on Matinee` : "My Matinee diary",
            url,
          });
          return;
        } catch {
          // Cancelled or unsupported — fall through to clipboard.
        }
      }
      await navigator.clipboard.writeText(url);
      toast({ message: "Profile link copied — diary included" });
    } catch {
      toast({ message: "Couldn't build the share link" });
    }
  };

  const word =
    "underline underline-offset-4 transition-opacity active:opacity-60";
  const counts = [
    attended.length > 0 && (
      <a key="seen" href="#seen" className={word}>
        <b className="font-semibold text-ink tabular-nums">{attended.length}</b> seen
      </a>
    ),
    log.length > 0 && (
      <a key="entries" href="#record" className={word}>
        <b className="font-semibold text-ink tabular-nums">{log.length}</b>{" "}
        lottery {log.length === 1 ? "entry" : "entries"}
      </a>
    ),
    wins.length > 0 && (
      <a key="wins" href="#record" className={word}>
        <b className="font-semibold text-ink tabular-nums">{wins.length}</b>{" "}
        {wins.length === 1 ? "win" : "wins"}
      </a>
    ),
    streak > 1 && (
      <span key="streak">
        <b className="font-semibold text-ink tabular-nums">{streak}</b> days in
        a row
      </span>
    ),
    follows.length > 0 && (
      <Link key="following" href="/notify" className={word}>
        <b className="font-semibold text-ink tabular-nums">{follows.length}</b>{" "}
        following
      </Link>
    ),
  ].filter(Boolean);

  return (
    <header>
      <h1 className="text-display [overflow-wrap:anywhere]">
        {profile.name || "Your diary"}
      </h1>
      {profile.bio && (
        <p className="mt-2 text-body text-ink-soft [overflow-wrap:anywhere]">
          {profile.bio}
        </p>
      )}
      {/* One line of what there is, in words; nothing until there is
          something. */}
      {counts.length > 0 && (
        // Running text, so each dot stays at the end of the line it follows.
        <p className="mt-2 text-caption leading-relaxed text-ink-soft">
          {counts.map((item, i) => (
            <span key={i}>
              {i > 0 && <span aria-hidden>{"\u00a0· "}</span>}
              <span className="whitespace-nowrap">{item}</span>
            </span>
          ))}
        </p>
      )}
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-body font-semibold text-ink">
        <button type="button" onClick={onEdit} className={word}>
          {profile.name ? "Edit profile" : "Add your name"}
        </button>
        <ShareButton variant="word" label="Share profile" onShare={shareProfile} />
        <button type="button" onClick={onSettings} className={word}>
          Settings
        </button>
        {follows.length === 0 && (
          <Link href="/notify" className={word}>
            Following
          </Link>
        )}
        {hasRecap && (
          <Link href="/wrapped" className={word}>
            Wrapped
          </Link>
        )}
      </p>
    </header>
  );
}
