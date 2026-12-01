"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Poster } from "@/components/Poster";
import { ProgramHead } from "@/components/ProgramHead";
import { useToast } from "@/components/Toast";
import { useApp } from "@/lib/store";
import { Show } from "@/lib/shows";
import {
  MAX_DIARY_TAGS,
  SENTIMENT_LABELS,
  type Sentiment,
  TEXT_LIMITS,
} from "@/lib/persistence";
import { localDay, performanceDateError } from "@/lib/performanceDate";


const PRESET_TAGS = ["First Preview", "Preview", "Opening Night"];

/** Downscale a picked photo (≤900px long edge, JPEG q0.8) to a data URL
 *  small enough to survive localStorage persistence. */
function downscalePhoto(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      try {
        const MAX_EDGE = 900;
        const scale = Math.min(
          1,
          MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight),
        );
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

const SENTIMENTS: Sentiment[] = ["recommend", "mixed", "disliked"];

export function LogScreen({
  show,
  entryId,
}: {
  show: Show;
  entryId?: string;
}) {
  const router = useRouter();
  const { diary, hydrated } = useApp();

  if (!hydrated) {
    return (
      <main className="px-4 pt-16 web:mx-auto web:max-w-[560px]">
        <div className="h-40 animate-pulse border-y border-line" aria-label="Loading diary" />
      </main>
    );
  }

  const initialEntry = entryId
    ? diary.find(
        (entry) => entry.id === entryId && entry.show.slug === show.slug,
      )
    : undefined;

  if (entryId && !initialEntry) {
    return (
      <main className="px-6 pt-16 text-center web:mx-auto web:max-w-[560px]">
        <h1 className="text-heading">That diary entry isn’t here anymore</h1>
        <p className="mt-2 text-body text-ink-soft">
          It may have been deleted or belong to another browser.
        </p>
        <button
          type="button"
          onClick={() => router.replace("/profile")}
          className="mt-6 h-12 rounded-full bg-crimson px-6 text-body font-semibold text-white"
        >
          Back to profile
        </button>
      </main>
    );
  }

  return (
    <LogEditor
      key={initialEntry?.id ?? `new-${show.slug}`}
      show={show}
      entryId={entryId}
      initialEntry={initialEntry}
    />
  );
}

function LogEditor({
  show,
  entryId,
  initialEntry,
}: {
  show: Show;
  entryId?: string;
  initialEntry?: ReturnType<typeof useApp>["diary"][number];
}) {
  const router = useRouter();
  const {
    addDiaryEntry,
    updateDiaryEntry,
    persistenceError,
  } = useApp();
  const toast = useToast();

  const [performanceDate, setPerformanceDate] = useState(
    initialEntry?.performanceDate ?? localDay(),
  );
  const [dateError, setDateError] = useState<string | null>(null);
  const dateInputRef = useRef<HTMLInputElement>(null);
  const [seat, setSeat] = useState(initialEntry?.seat ?? "");
  const [sentiment, setSentiment] = useState<Sentiment>(
    initialEntry?.sentiment ?? "recommend",
  );
  const [thoughts, setThoughts] = useState(initialEntry?.thoughts ?? "");
  const [tags, setTags] = useState<string[]>(initialEntry?.tags ?? []);
  const [customTags, setCustomTags] = useState<string[]>(
    initialEntry?.tags.filter((tag) => !PRESET_TAGS.includes(tag)) ?? [],
  );
  const [addingTag, setAddingTag] = useState(false);
  const [tagDraft, setTagDraft] = useState("");
  const [photo, setPhoto] = useState<string | null>(initialEntry?.photo ?? null);
  const [visibility, setVisibility] = useState<"public" | "private">(
    initialEntry?.visibility ?? "public",
  );
  const [note, setNote] = useState(initialEntry?.note ?? "");
  const tagInputRef = useRef<HTMLInputElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (addingTag) tagInputRef.current?.focus();
  }, [addingTag]);

  const toggleTag = (tag: string) => {
    if (!tags.includes(tag) && tags.length >= MAX_DIARY_TAGS) {
      toast({ message: `Choose up to ${MAX_DIARY_TAGS} tags` });
      return;
    }
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const commitTagDraft = () => {
    const tag = tagDraft.trim().replace(/^#\s*/, "").trim();
    if (tag) {
      if (!tags.includes(tag) && tags.length >= MAX_DIARY_TAGS) {
        toast({ message: `Choose up to ${MAX_DIARY_TAGS} tags` });
        return;
      }
      setCustomTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
      setTags((prev) => (prev.includes(tag) ? prev : [...prev, tag]));
    }
    setTagDraft("");
    setAddingTag(false);
  };

  const publish = () => {
    const error = performanceDateError(performanceDate);
    setDateError(error);
    if (error) {
      dateInputRef.current?.focus();
      return;
    }
    const entry = {
      performanceDate,
      seat: seat.trim(),
      sentiment,
      thoughts: thoughts.trim() || null,
      tags,
      visibility,
      note: note.trim() || null,
      photo,
    };
    if (entryId) {
      updateDiaryEntry(entryId, entry);
      toast({ message: "Diary entry updated" });
    } else {
      addDiaryEntry({
        ...entry,
        show,
        loggedAt: new Date().toISOString(),
      });
      toast({ message: "Saved on this device" });
    }
    router.push("/profile");
  };

  const field =
    "h-11 w-full border-b border-ink/25 bg-transparent text-body text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-ink";
  const fieldLabel = "block text-caption text-ink-soft";
  const word =
    "underline-offset-[6px] transition-[color,opacity] duration-150 active:opacity-60";

  return (
    // The log screen as a printed form (DESIGN.md §5): the show, then three
    // short sections on the page — no cards, no icons in front of fields.
    <main className="px-4 pb-14 web:mx-auto web:max-w-[640px] web:px-6">
      <header className="flex h-14 items-center justify-between">
        <button
          type="button"
          aria-label="Back"
          onClick={() => router.back()}
          className="-ml-2 flex size-11 items-center justify-center text-ink"
        >
          <ArrowLeft className="size-6" strokeWidth={2.2} />
        </button>
        <button
          type="button"
          onClick={publish}
          className="-mr-1 px-1 text-heading text-crimson transition-opacity active:opacity-60"
        >
          Save
        </button>
      </header>

      {persistenceError && (
        <p role="alert" className="mb-4 border-y border-crimson/40 py-3 text-caption text-ink">
          This browser can’t save changes right now. Keep this tab open and
          export your diary from Profile settings before you leave.
        </p>
      )}

      {/* What you saw */}
      <div className="mt-1 flex items-center gap-4 web:gap-5">
        <Poster
          show={show}
          shape="wide"
          className="w-[120px] shrink-0 rounded-[3px] web:w-[160px]"
          sizes="(min-width: 768px) 160px, 120px"
        />
        <div className="min-w-0">
          <h1 className="text-balance font-heading text-[24px] font-bold leading-tight">
            {show.title}
          </h1>
          <p className="mt-1 text-caption text-ink-soft">{show.venue}</p>
        </div>
      </div>

      <section className="mt-9">
        <ProgramHead title="The performance" />
        <div className="mt-4">
          <label htmlFor="log-date" className={fieldLabel}>
            Performance date
          </label>
          <input
            id="log-date"
            ref={dateInputRef}
            type="date"
            required
            max={localDay()}
            value={performanceDate}
            aria-invalid={Boolean(dateError)}
            aria-describedby={dateError ? "performance-date-error" : undefined}
            onChange={(event) => {
              setPerformanceDate(event.target.value);
              setDateError(null);
            }}
            className={field}
          />
          {dateError && (
            <p id="performance-date-error" role="alert" className="mt-2 text-caption text-crimson">
              {dateError}
            </p>
          )}
        </div>
        <div className="mt-5">
          <label htmlFor="log-seat" className={fieldLabel}>
            Seat or section (optional)
          </label>
          <input
            id="log-seat"
            value={seat}
            maxLength={TEXT_LIMITS.seat}
            onChange={(event) => setSeat(event.target.value)}
            placeholder="Orchestra · Row B · Seat 102"
            className={field}
          />
        </div>
      </section>

      <section className="mt-10">
        <ProgramHead title="What you thought" />
        {/* Sentiment: three words, the chosen one in ink and underlined. */}
        <div
          role="group"
          aria-label="How was it?"
          className="mt-3 flex flex-wrap gap-x-6"
        >
          {SENTIMENTS.map((key) => {
            const active = sentiment === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSentiment(key)}
                aria-pressed={active}
                className={`min-h-11 whitespace-nowrap text-body ${word} ${
                  active
                    ? "font-semibold text-ink underline decoration-2"
                    : "text-ink-soft"
                }`}
              >
                {SENTIMENT_LABELS[key]}
              </button>
            );
          })}
        </div>

        <textarea
          value={thoughts}
          maxLength={TEXT_LIMITS.thoughts}
          onChange={(e) => setThoughts(e.target.value)}
          aria-label="Your thoughts"
          placeholder="Write something..."
          rows={4}
          className="mt-3 w-full resize-none border-b border-ink/25 bg-transparent py-2 text-body text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-ink"
        />

        {/* Tags: words; the chosen ones in ink. */}
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
          {[...PRESET_TAGS, ...customTags].map((tag) => {
            const selected = tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                aria-pressed={selected}
                className={`min-h-9 text-body ${word} ${
                  selected
                    ? "font-semibold text-ink underline"
                    : "text-ink-soft"
                }`}
              >
                #{tag}
              </button>
            );
          })}
          {addingTag ? (
            <input
              ref={tagInputRef}
              value={tagDraft}
              maxLength={TEXT_LIMITS.tag}
              onChange={(e) => setTagDraft(e.target.value)}
              onBlur={commitTagDraft}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitTagDraft();
                if (e.key === "Escape") {
                  setTagDraft("");
                  setAddingTag(false);
                }
              }}
              aria-label="New tag"
              placeholder="Tag name"
              className="h-9 w-40 border-b border-ink/25 bg-transparent text-body text-ink outline-none placeholder:text-ink-faint focus:border-ink"
            />
          ) : (
            <button
              type="button"
              onClick={() => setAddingTag(true)}
              className={`min-h-9 text-body font-semibold text-ink underline ${word}`}
            >
              Add a tag
            </button>
          )}
        </div>

        {/* Photo */}
        <div className="mt-5">
          {photo ? (
            <div>
              {/* data: URL preview — next/image can't optimize data URLs */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                alt="Your photo from the show"
                className="aspect-[3/4] w-[160px] rounded-[3px] object-cover"
              />
              <button
                type="button"
                onClick={() => setPhoto(null)}
                className={`mt-2 min-h-9 text-caption font-semibold text-ink underline ${word}`}
              >
                Remove photo
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className={`min-h-9 text-body font-semibold text-ink underline ${word}`}
              >
                Add a photo
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                aria-label="Upload a photo from the show"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  void downscalePhoto(file).then((dataUrl) => {
                    if (dataUrl) setPhoto(dataUrl);
                    else toast({ message: "Couldn't read that photo" });
                  });
                }}
              />
            </>
          )}
        </div>

        {/* Visibility. Nothing is posted anywhere: "shown" means these
            thoughts appear on your own diary entry and in any profile link
            or image you choose to share. */}
        <div
          role="group"
          aria-label="Show them on your profile?"
          className="mt-5 flex flex-wrap items-baseline gap-x-5 text-body"
        >
          <span className="text-ink-soft">On your profile:</span>
          {(["public", "private"] as const).map((value) => {
            const active = visibility === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setVisibility(value)}
                aria-pressed={active}
                className={`min-h-9 ${word} ${
                  active ? "font-semibold text-ink underline decoration-2" : "text-ink-soft"
                }`}
              >
                {value === "public" ? "Shown" : "Hidden"}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-caption text-ink-faint">
          Saved on this device. Others see your profile only through a link
          you choose to share.
        </p>
      </section>

      <section className="mt-10">
        <ProgramHead title="Private note" detail="Only you" />
        <textarea
          value={note}
          maxLength={TEXT_LIMITS.note}
          onChange={(e) => setNote(e.target.value)}
          aria-label="Private note"
          placeholder="Something to remember..."
          rows={3}
          className="mt-3 w-full resize-none border-b border-ink/25 bg-transparent py-2 text-body text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-ink"
        />
      </section>

    </main>
  );
}
