"use client";

import { useState } from "react";
import { CollectionEditorSheet } from "@/components/CollectionEditorSheet";
import { RankSheet } from "@/components/RankSheet";
import { ProgramHead } from "@/components/ProgramHead";
import { Sheet } from "@/components/Sheet";
import { useToast } from "@/components/Toast";
import { TEXT_LIMITS } from "@/lib/persistence";
import { useApp } from "@/lib/store";
import { allShows } from "@/lib/shows";
import { DiaryList } from "./_components/DiaryList";
import {
  CollectionSheet,
  Favourites,
  ShelfWall,
} from "./_components/Shelf";
import {
  DiarySettingsSheets,
  SettingsSheet,
} from "./_components/DiarySettingsSheets";
import { ProfileHeader } from "./_components/ProfileHeader";
import { RecordSection } from "./_components/RecordSection";

type SheetName = "edit" | CollectionSheet | SettingsSheet | null;

export default function ProfilePage() {
  const [sheet, setSheet] = useState<SheetName>(null);
  const {
    profile,
    updateProfile,
    savedShows,
    attended,
    toggleSaved,
    addAttended,
    removeAttended,
    persistenceError,
    diary,
  } = useApp();
  const toast = useToast();

  const [draftName, setDraftName] = useState(profile.name);
  const [draftBio, setDraftBio] = useState(profile.bio ?? "");

  const openEdit = () => {
    setDraftName(profile.name);
    setDraftBio(profile.bio ?? "");
    setSheet("edit");
  };

  const saveProfile = () => {
    updateProfile({
      name: draftName.trim(),
      bio: draftBio.trim() || null,
    });
    setSheet(null);
    toast({ message: "Profile updated" });
  };

  // Search pools for the list editors: the catalog minus what's already
  // in each list.
  const savedSlugs = new Set(savedShows.map((s) => s.slug));
  const attendedSlugs = new Set(attended.map((s) => s.slug));
  const interestedCandidates = allShows().filter((s) => !savedSlugs.has(s.slug));
  const attendedCandidates = allShows().filter((s) => !attendedSlugs.has(s.slug));

  // A section on the printed page: a ProgramHead, an optional action word
  // beside the count, then the section. Anchored so the header's counts can
  // jump to it.
  const actionWord =
    "font-semibold text-ink underline underline-offset-4 transition-opacity active:opacity-60";

  return (
    <main className="px-4 pb-12 pt-6 web:mx-auto web:max-w-[760px] web:px-6">
      <ProfileHeader
        onEdit={openEdit}
        onSettings={() => setSheet("settings")}
      />

      {persistenceError && (
        <div role="alert" className="mt-6 border-y border-crimson/40 py-4">
          <p className="text-body font-semibold">Changes aren’t being saved</p>
          <p className="mt-1 text-caption text-ink-soft">
            This browser’s storage is unavailable or full. Keep this tab open
            and export your diary from Settings before leaving.
          </p>
        </div>
      )}

      <section id="diary" className="mt-10 scroll-mt-24">
        <ProgramHead title="Diary" detail={diary.length > 0 ? `${diary.length} logged` : undefined} />
        <DiaryList />
      </section>

      <section id="record" className="mt-12 scroll-mt-24">
        <ProgramHead title="Lottery record" />
        <RecordSection />
      </section>

      <section id="want-to-see" className="mt-12 scroll-mt-24">
        <ProgramHead
          title="Want to see"
          detail={
            <button type="button" onClick={() => setSheet("interested")} className={actionWord}>
              {savedShows.length > 0 ? `Edit list · ${savedShows.length}` : "Add"}
            </button>
          }
        />
        <ShelfWall
          shows={savedShows}
          onEdit={() => setSheet("interested")}
          emptyText="Shows you mark Want to see collect here."
        />
      </section>

      <section id="seen" className="mt-12 scroll-mt-24">
        <ProgramHead
          title="Seen"
          detail={
            <button type="button" onClick={() => setSheet("attended")} className={actionWord}>
              {attended.length > 0 ? `Edit list · ${attended.length}` : "Add"}
            </button>
          }
        />
        <ShelfWall
          shows={attended}
          onEdit={() => setSheet("attended")}
          emptyText="Shows you log or add collect here."
        />
      </section>

      <section id="favourites" className="mt-12 scroll-mt-24">
        <ProgramHead
          title="Favourites"
          detail={
            attended.length > 1 ? (
              <button type="button" onClick={() => setSheet("rank")} className={actionWord}>
                Rank
              </button>
            ) : undefined
          }
        />
        <Favourites onRank={() => setSheet("rank")} />
      </section>

      {/* Edit profile */}
      <Sheet
        open={sheet === "edit"}
        onClose={() => setSheet(null)}
        title="Edit profile"
      >
        <label htmlFor="profile-name" className="mb-2 mt-6 block text-caption font-medium text-ink-soft">
          Name
        </label>
        <input
          id="profile-name"
          value={draftName}
          maxLength={TEXT_LIMITS.name}
          onChange={(e) => setDraftName(e.target.value)}
          className="h-11 w-full border-b border-ink/25 bg-transparent text-body text-ink outline-none transition-colors focus:border-ink"
        />
        <label htmlFor="profile-bio" className="mb-2 mt-5 block text-caption font-medium text-ink-soft">
          About you
        </label>
        <textarea
          id="profile-bio"
          value={draftBio}
          maxLength={TEXT_LIMITS.bio}
          onChange={(e) => setDraftBio(e.target.value)}
          placeholder="What do you like to see?"
          rows={3}
          className="w-full resize-none border-b border-ink/25 bg-transparent py-2 text-body text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-ink"
        />
        <button
          type="button"
          onClick={saveProfile}
          className="mt-7 flex h-12 w-full items-center justify-center rounded-md bg-crimson text-body font-semibold text-white transition-[background-color,transform] duration-150 active:scale-[0.98] active:bg-crimson-pressed"
        >
          Save changes
        </button>
      </Sheet>

      <DiarySettingsSheets sheet={sheet} setSheet={setSheet} />

      {/* Collection drill-ins — search-and-add editors */}
      <CollectionEditorSheet
        open={sheet === "interested"}
        onClose={() => setSheet(null)}
        title="Want to see"
        members={savedShows}
        candidates={interestedCandidates}
        onAdd={(show) => toggleSaved(show.slug)}
        onRemove={(show) => toggleSaved(show.slug)}
        searchPlaceholder="Search shows to add"
        emptyText="Search a show to add it, or tap Want to see on any show."
      />
      <CollectionEditorSheet
        open={sheet === "attended"}
        onClose={() => setSheet(null)}
        title="Seen"
        members={attended}
        candidates={attendedCandidates}
        onAdd={(show) => addAttended(show.slug)}
        onRemove={(show) => removeAttended(show.slug)}
        searchPlaceholder="Search shows you've seen"
        emptyText="Search a show you've seen to add it here."
      />
      <RankSheet open={sheet === "rank"} onClose={() => setSheet(null)} />
    </main>
  );
}
