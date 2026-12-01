import Link from "next/link";
import { BackHeader } from "@/components/BackHeader";
import { analyticsEnabled } from "@/lib/analytics";
import { CONTACT_EMAIL, formatCheckedLong } from "@/lib/contact";
import { pageCountingEnabled } from "@/lib/pageCounting";
import {
  allPrograms,
  programsLastVerified,
  programsOldestVerified,
  wayInProgram,
} from "@/lib/programs";
import { runningShows } from "@/lib/shows";
import { allTheaters, theatersLastVerified } from "@/lib/theaters";

export const metadata = {
  title: "About",
  description:
    "How this works: hand-curated Broadway rush & lottery data, and why there's no scraper behind it.",
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="group mt-9 first:mt-0">
      <div className="rule-double mb-7 group-first:hidden" aria-hidden />
      <h2 className="text-heading">{title}</h2>
      <div className="mt-3 flex flex-col gap-3 text-body text-ink-soft">
        {children}
      </div>
    </section>
  );
}

function Endpoint({ path }: { path: string }) {
  return (
    <a
      href={path}
      className="flex h-12 items-center rounded-full bg-inset px-4 font-mono text-[15px] text-ink transition-transform duration-150 active:scale-[0.98]"
    >
      GET {path}
    </a>
  );
}

export default function AboutPage() {
  // Every number here is computed from the catalog, so the claims stay as
  // true as the data. "Checked" means confirmed on the show's own site.
  const programs = allPrograms();
  const programCount = programs.length;
  const checkedCount = programs.filter(
    (program) => program.unverified === undefined,
  ).length;
  const unverifiedCount = programCount - checkedCount;
  const oldestCheck = formatCheckedLong(programsOldestVerified());
  const newestCheck = formatCheckedLong(programsLastVerified());
  const checkedWhen =
    oldestCheck === newestCheck
      ? `on ${newestCheck}`
      : `between ${oldestCheck} and ${newestCheck}`;
  const houseCount = allTheaters().length;
  const housesChecked = formatCheckedLong(theatersLastVerified());
  const running = runningShows();
  // Only rows confirmed on the show's own site count toward the claim.
  const under50 = running.filter((show) => {
    const wayIn = wayInProgram(show.slug, null);
    return wayIn !== null && wayIn.vouched && wayIn.program.price < 50;
  }).length;

  return (
    <main className="px-4 pb-12 web:mx-auto web:max-w-[640px]">
      <BackHeader title="About Matinee" />

      <div className="mt-4">
        <Section title="The cheap seats exist. The interface doesn't.">
          <p>
            Of the {running.length} running shows Matinee tracks,{" "}
            <b className="font-semibold text-ink">
              {under50} have an official way in for under $50
            </b>{" "}
            that the show&apos;s own site confirms: digital lotteries,
            box-office rush, standing room.
          </p>
          <p>
            The catch is timing. Those programs live on four or five
            separate platforms and open and close at odd hours. The free
            lists are good, and TodayTix sends an alert when each of its own
            lotteries opens, but nothing shows what is open right now across
            every seller. Matinee is that board, plus a push when a window
            you follow opens, plus the map.
          </p>
          <p>
            In town for a few days?{" "}
            <Link
              href="/trip"
              className="font-semibold text-ink underline underline-offset-2"
            >
              Trip mode
            </Link>{" "}
            lays out what to enter on each day of your visit.
          </p>
        </Section>

        <Section title="Why the data is curated by hand">
          <p>
            There is no API for any of this. We checked properly — the
            research is in the repo (RESEARCH.md). Every rush and lottery
            program here ({programCount} of them) was entered by hand and
            checked against the show&apos;s own site {checkedWhen}.{" "}
            <b className="font-semibold text-ink">
              {checkedCount} are confirmed there. {unverifiedCount} are not
            </b>
            : the show&apos;s site doesn&apos;t state the price, the seller or
            the hours, so the row is marked Unverified and says why. The{" "}
            {houseCount} Broadway houses were entered by hand and checked
            against Wikipedia&apos;s list of Broadway theatres on{" "}
            {housesChecked}.
          </p>
          <p>
            That&apos;s a feature, not a fallback: the dataset is small,
            slow-moving, and legible. Every row shows the day it was last
            checked and the page it was checked against. A row we
            couldn&apos;t confirm, or one not re-checked in two weeks, is
            marked unverified and never sends an alert. Every row has a link
            to report a wrong fact.
          </p>
        </Section>

        <Section title="Who actually sells Broadway tickets">
          <p>
            No single seller covers Broadway. Ticketing follows theater
            ownership: the Shubert houses sell through Telecharge, the
            Nederlander and Disney houses through Broadway Direct, the ATG
            houses through ATG Tickets, and the nonprofits through their own
            box offices. That split is the most quietly confusing fact in
            Broadway ticket-buying, and it&apos;s why{" "}
            <Link
              href="/district"
              className="font-semibold text-ink underline underline-offset-2"
            >
              the District map
            </Link>{" "}
            colors every house by who sells it.
          </p>
        </Section>

        <Section title="What we deliberately didn't build">
          <p>
            Judgment is most visible in the rejections, so here they are:
          </p>
          <p>
            <b className="font-semibold text-ink">No scraping.</b>{" "}
            Ticketmaster&apos;s terms prohibit automated retrieval outright,
            and courts have entertained the copyright theory behind that.
            SeatGeek sits behind bot protection. A product built on scraping
            these is a product built on sand.
          </p>
          <p>
            <b className="font-semibold text-ink">
              No lottery-entry automation.
            </b>{" "}
            Every known bot drives a real browser or a phone emulator with
            someone&apos;s personal login, and every one we studied rotted
            within weeks. We link you to the entry page at the right moment
            instead; you enter yourself.
          </p>
          <p>
            <b className="font-semibold text-ink">No resale APIs.</b>{" "}
            StubHub&apos;s and TodayTix&apos;s APIs are partner-only, and
            SeatGeek&apos;s terms forbid showing other sellers&apos; listings
            beside its data. Purchases here always deep-link out to the
            official seller — we are the index, never the checkout.
          </p>
          <p>
            <b className="font-semibold text-ink">
              No marketplace, in the end.
            </b>{" "}
            This app began as a study of a peer-to-peer ticket marketplace,
            and for a while it carried a working replica. We retired it: a
            demo marketplace can only ever be theater about theater — fake
            listings, fake sales — while everything else here runs on real,
            verifiable data. The app the reference marketplace still deserves
            credit for is named below.
          </p>
        </Section>

        <Section title="Open data">
          <p>
            The datasets are the spine of this product, so they&apos;re
            published — stamped, structured, and free to build on:
          </p>
          <Endpoint path="/api/programs.json" />
          <Endpoint path="/api/theaters.json" />
          <p className="text-caption text-ink-faint">
            All times America/New_York. Verify with the linked platform
            before you plan a night around a row.
          </p>
        </Section>

        {(pageCountingEnabled || analyticsEnabled) && (
          <Section title="What we count">
            {pageCountingEnabled && (
              <p>
                Matinee counts page views with Vercel Web Analytics. It uses
                no cookies: Vercel recognizes a visit by a hash of the request
                that it resets every day, so no one is followed from one day to
                the next. Only the page&apos;s address is sent, never anything
                after it, so a shared diary link is never counted with what is
                in it.
              </p>
            )}
            {analyticsEnabled && (
              <p>
                Matinee counts a few anonymous events with PostHog: taps through
                to an official seller, follows, alert sign-ups, and alerts sent
                and opened. It runs in PostHog&apos;s cookieless mode, so
                nothing is stored on your device, there is no profile of you,
                and nothing records your screen.
              </p>
            )}
          </Section>
        )}

        <Section title="Sources & credits">
          <p>
            <b className="font-semibold text-ink">Wikidata.</b> Each house
            carries cross-reference IDs (Wikidata → IBDB and Playbill) seeded
            from Wikidata&apos;s CC0 data — then audited by hand, because the
            seed has real errors: Wikidata lists the Gershwin at 15,408
            seats. It has about 1,933. That one number is the whole argument
            for hand-curation.
          </p>
          <p>
            <b className="font-semibold text-ink">TDF.</b> The live TKTS
            board comes from TDF&apos;s public TKTS Live page, and always
            renders with TDF&apos;s own &quot;updated&quot; stamp — never our
            fetch time. When their board is stale, ours says so.
          </p>
        </Section>

        <Section title="Colophon">
          <p>
            Built with Next.js, React, Tailwind, and Motion. The visual
            design began as a clone of the Theatr iOS app, built as a study.
            The product is different: no resale, only the official sellers.
            The design language is documented in DESIGN.md; the phased build
            lives in PLAN.md. This is a personal portfolio project. It is not
            affiliated with Theatr, the ticketing platforms, or any theater
            owner, and poster art belongs to its productions.
          </p>
          <p>
            Matinee was built with AI coding tools (Claude Code). Program
            facts are checked against each show&apos;s own site:{" "}
            {checkedCount} of {programCount} rows are confirmed there, the
            other {unverifiedCount} are marked Unverified, and every row says
            when it was checked and against which page.
          </p>
          <p>
            To have a poster or any other material taken down, email{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Takedown request")}`}
              className="font-semibold text-ink underline underline-offset-2"
            >
              {CONTACT_EMAIL}
            </a>{" "}
            and it will be removed.
          </p>
        </Section>
      </div>
    </main>
  );
}
