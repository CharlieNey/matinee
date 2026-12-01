import { ClosingSoonList } from "@/components/ClosingSoonList";

export const metadata = {
  title: "Broadway shows closing soon",
  description:
    "Broadway and Off-Broadway shows with a final performance in the next six weeks, soonest first, with every rush, lottery and standing-room way in.",
  alternates: { canonical: "/closing" },
};

export default function ClosingPage() {
  return (
    <main className="px-4 pb-6 pt-6 web:mx-auto web:max-w-[720px] web:px-6">
      <h1 className="text-display">Closing soon</h1>
      <p className="mt-2 text-caption text-ink-soft">
        Final performances in the next six weeks, from each show&apos;s own site.
      </p>
      <ClosingSoonList />
    </main>
  );
}
