"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Armchair,
  Calendar,
  Eye,
  EyeOff,
  Plus,
  Star,
  ThumbsUp,
  X,
} from "lucide-react";
import { Poster } from "@/components/Poster";
import { useToast } from "@/components/Toast";
import { useApp } from "@/lib/store";
import { Show } from "@/lib/shows";
import { MAX_DIARY_TAGS, TEXT_LIMITS } from "@/lib/persistence";
import { localDay, performanceDateError } from "@/lib/performanceDate";

type Sentiment = "recommend" | "mixed" | "disliked";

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

/* Sentiment glyphs — gold thumbs-up with star; gray faces for the rest */
function RecommendGlyph({ active }: { active: boolean }) {
  return (
    <span
      className={`relative flex size-14 items-center justify-center transition-opacity duration-150 ${
        active ? "" : "opacity-45 grayscale"
      }`}
    >
      <ThumbsUp className="size-9 text-gold" fill="currentColor" strokeWidth={0} />
      <Star
        className="absolute right-1 top-0.5 size-4 text-gold"
        fill="currentColor"
        strokeWidth={0}
      />
    </span>
  );
}

function FaceGlyph({
  kind,
  active,
}: {
  kind: "mixed" | "disliked";
  active: boolean;
}) {
  return (
    <span
      className={`flex size-14 items-center justify-center transition-opacity duration-150 ${
        active ? "" : "opacity-70"
      }`}
    >
      <svg viewBox="0 0 48 48" className="size-12" aria-hidden>
        <circle cx="24" cy="24" r="20" fill={active ? "#cfc9c4" : "#dedad6"} />
        {kind === "mixed" ? (
          <g
            stroke="#6f6862"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M15 21h6" />
            <path d="M28 19.5h6" />
            <path d="M18.5 30.5 29 28.5" />
          </g>
        ) : (
          <g
            stroke="#6f6862"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M14.5 17.5 20 23M20 17.5 14.5 23" />
            <path d="M28 17.5 33.5 23M33.5 17.5 28 23" />
            <path d="M17 32.5c2.2-3 4.6-4.5 7-4.5s4.8 1.5 7 4.5" />
          </g>
        )}
      </svg>
    </span>
  );
}

const SENTIMENTS: { key: Sentiment; label: string }[] = [
  { key: "recommend", label: "Recommend it" },
  { key: "mixed", label: "Mixed feelings" },
  { key: "disliked", label: "Didn't like it" },
];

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
        <div className="h-40 animate-pulse rounded-card bg-paper" aria-label="Loading diary" />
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
          className="mt-6 h-12 rounded-full bg-vermilion px-6 text-body font-semibold text-white"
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

  const fieldCard = "rounded-card bg-paper";

  return (
    <main className="px-4 pb-12 web:mx-auto web:max-w-[560px]">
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
          className="-mr-1 px-1 text-heading text-vermilion transition-opacity active:opacity-60"
        >
          Save
        </button>
      </header>

      {persistenceError && (
        <p role="alert" className="mb-3 rounded-card bg-blush p-4 text-caption text-ink">
          This browser can’t save changes right now. Keep this tab open and
          export your diary from Profile settings before you leave.
        </p>
      )}

      {/* What you saw */}
      <section className={`${fieldCard} mt-2 divide-y divide-line px-4`}>
        <div className="flex items-center gap-4 py-4">
          <Poster show={show} shape="wide" className="w-[88px] rounded-[3px]" />
          <div className="min-w-0">
            <h1 className="truncate text-[20px] font-bold tracking-tight">
              {show.title}
            </h1>
            <p className="truncate text-body text-ink-soft">{show.venue}</p>
          </div>
        </div>
        <label className="flex items-center gap-4 py-4">
          <Calendar className="size-6 shrink-0" strokeWidth={1.8} />
          <span className="min-w-0 flex-1">
            <span className="block text-label font-medium text-ink-soft">
              Performance date
            </span>
            <input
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
              className="mt-0.5 w-full bg-transparent text-body text-ink outline-none"
            />
          </span>
        </label>
        {dateError && (
          <p id="performance-date-error" role="alert" className="py-3 text-caption text-vermilion">
            {dateError}
          </p>
        )}
        <label className="flex items-center gap-4 py-4">
          <Armchair className="size-6 shrink-0" strokeWidth={1.8} />
          <span className="min-w-0 flex-1">
            <span className="block text-label font-medium text-ink-soft">
              Seat or section <span className="font-normal">(optional)</span>
            </span>
            <input
              value={seat}
              maxLength={TEXT_LIMITS.seat}
              onChange={(event) => setSeat(event.target.value)}
              placeholder="Orchestra · Row B · Seat 102"
              className="mt-0.5 w-full bg-transparent text-body text-ink outline-none placeholder:text-ink-faint"
            />
          </span>
        </label>
      </section>

      <h2 className="mt-8 text-title">Share your thoughts</h2>

      <section className={`${fieldCard} mt-4`}>
        {/* Sentiment */}
        <div className="grid grid-cols-3 border-b border-line px-2 py-5">
          {SENTIMENTS.map(({ key, label }) => {
            const active = sentiment === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSentiment(key)}
                aria-pressed={active}
                className="flex flex-col items-center gap-1.5 transition-transform duration-150 active:scale-[0.96]"
              >
                {key === "recommend" ? (
                  <RecommendGlyph active={active} />
                ) : (
                  <FaceGlyph kind={key} active={active} />
                )}
                <span
                  className={`whitespace-nowrap text-[15px] leading-tight ${
                    active ? "font-semibold text-ink" : "text-ink-soft"
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="p-4">
          <textarea
            value={thoughts}
            maxLength={TEXT_LIMITS.thoughts}
            onChange={(e) => setThoughts(e.target.value)}
            aria-label="Your thoughts"
            placeholder="Write something..."
            rows={5}
            className="w-full resize-none bg-transparent text-body text-ink outline-none placeholder:text-ink-faint"
          />

          {/* Tags */}
          <div className="mt-2 flex flex-wrap gap-2">
            {[...PRESET_TAGS, ...customTags].map((tag) => {
              const selected = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-pressed={selected}
                  className={`h-9 rounded-lg border px-3 text-body transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.97] ${
                    selected
                      ? "border-espresso bg-espresso text-white"
                      : "border-line text-ink-faint"
                  }`}
                >
                  # {tag}
                </button>
              );
            })}
          </div>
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
              placeholder="Tag name"
              className="mt-3 h-9 w-40 rounded-lg bg-inset px-3 text-body text-ink outline-none placeholder:text-ink-faint"
            />
          ) : (
            <button
              type="button"
              onClick={() => setAddingTag(true)}
              className="mt-3 block text-body text-ink-faint transition-opacity active:opacity-60"
            >
              + Add Tag
            </button>
          )}

          {/* Photo */}
          <div className="mt-4">
            {photo ? (
              <div className="relative w-[130px]">
                {/* data: URL preview — next/image can't optimize data URLs */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt="Your photo from the show"
                  className="aspect-[3/4] w-full rounded-2xl object-cover"
                />
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={() => setPhoto(null)}
                  className="absolute right-1.5 top-1.5 rounded-full bg-espresso/60 p-1 text-white transition-transform active:scale-90"
                >
                  <X className="size-4" strokeWidth={2.4} />
                </button>
              </div>
            ) : (
              <div>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="flex aspect-[3/4] w-[130px] flex-col items-center justify-center gap-2 rounded-2xl border border-line text-ink transition-transform duration-150 active:scale-[0.98]"
                >
                  <Plus className="size-6" strokeWidth={2} />
                  <span className="px-3 text-center text-body font-semibold leading-snug">
                    Upload Photo
                  </span>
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
              </div>
            )}
          </div>

          {/* Visibility. Nothing is posted anywhere: "shown" means these
              thoughts appear on your own diary card and in any profile link
              or image you choose to share. */}
          <button
            type="button"
            onClick={() =>
              setVisibility((v) => (v === "public" ? "private" : "public"))
            }
            className={`mt-5 flex h-9 items-center gap-1.5 rounded-lg px-3 text-[15px] font-semibold transition-[background-color,color,transform] duration-200 active:scale-[0.97] ${
              visibility === "public"
                ? "bg-sage text-sage-ink"
                : "bg-inset text-ink-soft"
            }`}
          >
            {visibility === "public" ? (
              <Eye className="size-[18px]" strokeWidth={2} />
            ) : (
              <EyeOff className="size-[18px]" strokeWidth={2} />
            )}
            {visibility === "public"
              ? "Shown on your profile"
              : "Hidden on your profile"}
          </button>
          <p className="mt-2 text-caption text-ink-faint">
            Saved on this device. Others see your profile only through a link
            you choose to share.
          </p>
        </div>
      </section>

      <h2 className="mt-8 text-title">Private note</h2>
      <section className={`${fieldCard} mt-4 p-4`}>
        <textarea
          value={note}
          maxLength={TEXT_LIMITS.note}
          onChange={(e) => setNote(e.target.value)}
          aria-label="Private note"
          placeholder="Something to remember..."
          rows={3}
          className="w-full resize-none bg-transparent text-body text-ink outline-none placeholder:text-ink-faint"
        />
      </section>
      <p className="mt-2 text-caption text-ink-faint">
        Only you can see your private note.
      </p>
    </main>
  );
}
