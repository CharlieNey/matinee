"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
import { Poster } from "@/components/Poster";
import { Sheet } from "@/components/Sheet";
import { TktsBoardSheet } from "@/components/TktsBoard";
import { nyClock, shortWait } from "@/lib/clock";
import { officialTicketsForShow } from "@/lib/officialTickets";
import {
  getProgramStatus,
  isProgramTrusted,
  ProgramStatus,
  programKindLabel,
  programsForShow,
} from "@/lib/programs";
import { Show } from "@/lib/shows";
import {
  allTheaters,
  currentShowAt,
  ibdbUrl,
  Theater,
  Ticketer,
  TICKETER_LABELS,
} from "@/lib/theaters";
import { useNow } from "@/lib/useNow";

/*
 * Hand-drawn SVG of the theater district — a stylized diagram, not geography
 * (DESIGN.md ethos: a hand-drawn map of hand-curated data). Grid: W 41st–54th
 * as rows, 8th/7th/6th Avenues as columns, Broadway cutting the diagonal.
 */

const VIEW_W = 1000;
const VIEW_H = 1280;
const Y_TOP = 60;
const ROW = 76;
const AVE_8 = 110;
const AVE_7 = 560;
const AVE_6 = 920;

const STREETS = Array.from({ length: 14 }, (_, i) => 54 - i);
const AVENUES = [
  { x: AVE_8, label: "8th Ave" },
  { x: AVE_7, label: "7th Ave" },
  { x: AVE_6, label: "6th Ave" },
];

/* Map labels are HTML at a fixed 12px over the scaled SVG, not SVG text:
   on a phone the map draws at about a third of its size, so 13-unit SVG
   text came out about 5px tall. In-map labels sit where they clear every
   dot even at phone scale. */
const MAP_LABEL =
  "pointer-events-none absolute whitespace-nowrap text-[12px] leading-[14px]";

function pct(value: number, total: number): string {
  return `${(value / total) * 100}%`;
}

function streetY(street: number): number {
  return Y_TOP + (54 - street) * ROW;
}

/** Broadway's diagonal, fitted through the on-Broadway houses. */
function broadwayX(y: number): number {
  return 630 - (280 * (streetY(41) - y)) / (streetY(41) - streetY(54));
}

const TICKETER_COLORS: Record<Ticketer, string> = {
  telecharge: "var(--color-espresso)",
  "broadway-direct": "var(--color-vermilion)",
  atg: "var(--color-gold)",
  own: "var(--color-sage-ink)",
};

const LEGEND: { ticketer: Ticketer; label: string }[] = [
  { ticketer: "telecharge", label: "Shubert → Telecharge" },
  { ticketer: "broadway-direct", label: "Nederlander & Disney → Broadway Direct" },
  { ticketer: "atg", label: "ATG → ATG Tickets" },
  { ticketer: "own", label: "Nonprofits → own box office" },
];

/* Lincoln Center (W 65th) is off the grid: a band under W 41st, below a
   dashed rule, with its label beside the dot. */
const BAND_Y = 1112;
const INSET_DOT = { cx: AVE_8, cy: 1196 };

const TKTS_Y = streetY(47);
const TKTS_X = broadwayX(TKTS_Y);

/* Where the Broadway label starts: between the Broadway Theatre (W 53rd)
   and the Winter Garden (W 50th), the one stretch with no dots beside it. */
const BROADWAY_LABEL_Y = 165;

function dotXY(theater: Theater): { cx: number; cy: number } {
  return theater.inset
    ? INSET_DOT
    : { cx: theater.x, cy: streetY(theater.street) };
}

function statusLine(status: ProgramStatus, now: Date): string {
  switch (status.state) {
    case "open":
    case "closes-soon":
      if (status.whileSuppliesLast) return "Open · while they last";
      if (status.countdownMs !== null && status.countdownMs < 60 * 60_000) {
        return `Closes in ${shortWait(status.countdownMs)}`;
      }
      return status.nextCloseAt
        ? `Open · closes ${nyClock(status.nextCloseAt, now)}`
        : "Open now";
    case "opens-later-today":
    case "next-open-day":
      return status.nextOpenAt
        ? `Opens ${nyClock(status.nextOpenAt, now)}`
        : "Opens later this week";
    case "closed-today":
      return status.nextOpenAt
        ? `Closed · opens ${nyClock(status.nextOpenAt, now)}`
        : "Closed today";
  }
}

type Entry = {
  theater: Theater;
  show: Show | undefined;
  statuses: { kind: string; price: number; line: string; live: boolean }[];
  hasOpen: boolean;
};

export function DistrictMap() {
  const now = useNow();
  const [filter, setFilter] = useState<Ticketer | null>(null);
  const [selected, setSelected] = useState<Theater | null>(null);
  const [hovered, setHovered] = useState<Theater | null>(null);
  const [tktsHover, setTktsHover] = useState(false);
  const [tktsOpen, setTktsOpen] = useState(false);

  const entries = useMemo<Entry[]>(
    () =>
      allTheaters().map((theater) => {
        const show = currentShowAt(theater);
        const statuses = (show && now ? programsForShow(show.slug) : []).map(
          (program) => {
            const status = getProgramStatus(now!, program);
            const trusted = isProgramTrusted(program, now!);
            const live =
              trusted &&
              (status.state === "open" || status.state === "closes-soon");
            return {
              kind: programKindLabel(program.kind),
              price: program.price,
              line: trusted ? statusLine(status, now!) : "Unverified",
              live,
            };
          },
        );
        return {
          theater,
          show,
          statuses,
          hasOpen: statuses.some((s) => s.live),
        };
      }),
    [now],
  );

  const openCount = entries.filter((e) => e.hasOpen).length;
  const selectedEntry = selected
    ? entries.find((e) => e.theater === selected)
    : null;

  const dimmed = (t: Theater) => filter !== null && t.ticketer !== filter;

  /* Hover card data — one shape for theaters and the TKTS booth. Rendered as
     an HTML overlay (not SVG text) so it stays crisp at any map scale and
     sidesteps the title-in-SVG hydration bug noted below. */
  const hoveredEntry = hovered
    ? entries.find((e) => e.theater === hovered)
    : null;
  const tip = hoveredEntry
    ? {
        ...dotXY(hoveredEntry.theater),
        // Top rows would clip above the card — flip the tip below the dot.
        flip: !hoveredEntry.theater.inset && hoveredEntry.theater.street >= 53,
        title: hoveredEntry.theater.name,
        line: hoveredEntry.show?.title ?? "Dark — between shows",
        dark: !hoveredEntry.show,
        open: hoveredEntry.hasOpen,
      }
    : tktsHover
      ? {
          cx: TKTS_X,
          cy: TKTS_Y - 10,
          flip: false,
          title: "TKTS booth",
          line: "Same-day discounts · Duffy Square",
          dark: false,
          open: false,
        }
      : null;

  return (
    <div>
      {/* Legend — doubles as the who-sells-what explainer */}
      <div className="flex flex-wrap gap-2">
        {LEGEND.map(({ ticketer, label }) => {
          const active = filter === ticketer;
          return (
            <button
              key={ticketer}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(active ? null : ticketer)}
              className={`flex h-9 items-center gap-2 rounded-full bg-paper px-3.5 text-caption font-semibold transition-[opacity,transform,background-color] duration-150 active:scale-[0.97] web:hover:bg-inset ${
                filter !== null && !active ? "opacity-40 web:hover:opacity-100" : ""
              }`}
            >
              <span
                className="size-2.5 rounded-full"
                style={{ background: TICKETER_COLORS[ticketer] }}
              />
              {label}
            </button>
          );
        })}
      </div>
      <p className="mt-2.5 text-caption text-ink-soft">
        <b className="font-semibold text-ink">{openCount}</b> theater
        {openCount === 1 ? "" : "s"} with an entry window open right now ·
        hollow dots are dark theaters
      </p>

      <div className="mt-4 rounded-card bg-paper p-3 web:p-5">
        {/* Avenue names, above the map (ml-8 = the street column) */}
        <div aria-hidden className="relative ml-8 h-5">
          {AVENUES.map(({ x, label }) => (
            <span
              key={label}
              className={`${MAP_LABEL} top-0 -translate-x-1/2 font-semibold text-ink-soft`}
              style={{ left: pct(x, VIEW_W) }}
            >
              {label}
            </span>
          ))}
        </div>
        <div className="flex">
        {/* Street names, in a column beside the map */}
        <div aria-hidden className="relative w-8 shrink-0">
          {STREETS.map((street) => (
            <span
              key={street}
              className={`${MAP_LABEL} left-0 -translate-y-1/2 text-ink-faint`}
              style={{ top: pct(streetY(street), VIEW_H) }}
            >
              W {street}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          role="group"
          aria-label="Map of Broadway theaters, W 41st to W 54th Street"
          className="w-full"
        >
          {/* Streets */}
          {STREETS.map((street) => (
            <line
              key={street}
              x1={24}
              y1={streetY(street)}
              x2={950}
              y2={streetY(street)}
              stroke="var(--color-line)"
              strokeWidth={1.5}
            />
          ))}

          {/* Avenues */}
          {AVENUES.map(({ x, label }) => (
            <line
              key={label}
              x1={x}
              y1={30}
              x2={x}
              y2={1085}
              stroke="var(--color-line)"
              strokeWidth={2.5}
            />
          ))}

          {/* Broadway */}
          <line
            x1={broadwayX(1085)}
            y1={1085}
            x2={broadwayX(30)}
            y2={30}
            stroke="var(--color-ink-faint)"
            strokeWidth={2.5}
          />

          {/* Lincoln Center: off the grid, below the rule */}
          <line
            x1={24}
            y1={BAND_Y}
            x2={950}
            y2={BAND_Y}
            stroke="var(--color-line)"
            strokeWidth={1.5}
            strokeDasharray="8 8"
          />

          {/* Theaters */}
          {entries.map(({ theater, show, hasOpen }) => {
            const { cx, cy } = dotXY(theater);
            const color = TICKETER_COLORS[theater.ticketer];
            const dark = !show;
            const isSelected = selected === theater;
            const isHovered = hovered === theater;
            return (
              <g
                key={theater.name}
                role="button"
                tabIndex={0}
                aria-label={`${theater.name}${show ? ` — ${show.title}` : " — dark"}`}
                className="outline-none"
                onClick={() => {
                  setHovered(null);
                  setSelected(theater);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(theater);
                  }
                }}
                onMouseEnter={() => setHovered(theater)}
                onMouseLeave={() =>
                  setHovered((h) => (h === theater ? null : h))
                }
                onFocus={() => setHovered(theater)}
                onBlur={() => setHovered((h) => (h === theater ? null : h))}
                style={{
                  cursor: "pointer",
                  opacity: dimmed(theater) && !isHovered ? 0.18 : 1,
                  transition: "opacity 150ms ease-out",
                }}
              >
                {/* No SVG <title> here: React 19 + WebKit disagree on how a
                    title-in-SVG hydrates (Safari-only mismatch that knocks
                    data-layout off <html>). The aria-label above carries the
                    accessible name; hover detail lives in the HTML tip. */}
                {/* generous hit area */}
                <circle cx={cx} cy={cy} r={22} fill="transparent" />
                {hasOpen && (
                  /* marquee bulbs: a dotted ring marks a live entry window */
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? 18 : 16}
                    fill="none"
                    stroke={color}
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeDasharray="0.1 6.3"
                    opacity={0.55}
                    style={{ transition: "r 150ms ease-out" }}
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 11.5 : 9}
                  fill={dark ? "var(--color-paper)" : color}
                  stroke={
                    isSelected
                      ? "var(--color-ink)"
                      : dark
                        ? "var(--color-ink-faint)"
                        : "var(--color-paper)"
                  }
                  strokeWidth={isSelected ? 3 : 2}
                  style={{ transition: "r 150ms ease-out" }}
                />
              </g>
            );
          })}

          {/* TKTS booth — the red steps at Duffy Square (Broadway & W 47th) */}
          <g
            role="button"
            tabIndex={0}
            aria-label="TKTS booth, Duffy Square — same-day discount board"
            className="outline-none"
            onClick={() => {
              setTktsHover(false);
              setTktsOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setTktsOpen(true);
              }
            }}
            onMouseEnter={() => setTktsHover(true)}
            onMouseLeave={() => setTktsHover(false)}
            onFocus={() => setTktsHover(true)}
            onBlur={() => setTktsHover(false)}
            style={{
              cursor: "pointer",
              opacity: filter !== null ? 0.18 : 1,
              transform: tktsHover ? "scale(1.1)" : undefined,
              transformBox: "fill-box",
              transformOrigin: "center",
              transition: "opacity 150ms ease-out, transform 150ms ease-out",
            }}
          >
            <circle cx={TKTS_X} cy={TKTS_Y - 4} r={22} fill="transparent" />
            {[
              { w: 30, dy: 0 },
              { w: 22, dy: -7 },
              { w: 14, dy: -14 },
            ].map(({ w, dy }) => (
              <rect
                key={dy}
                x={TKTS_X - w / 2}
                y={TKTS_Y + dy - 2.5}
                width={w}
                height={5}
                rx={1.5}
                fill="var(--color-vermilion)"
              />
            ))}
          </g>
        </svg>

        {/* In-map labels (HTML, 12px). Each spot clears the dots at phone
            scale: checked against every theater's position. */}
        <span
          aria-hidden
          className={`${MAP_LABEL} font-semibold text-ink-soft`}
          style={{
            // 30 units off the line, so its end clears the Winter Garden dot.
            left: pct(broadwayX(BROADWAY_LABEL_Y) + 30, VIEW_W),
            top: `calc(${pct(BROADWAY_LABEL_Y, VIEW_H)} - 14px)`,
            transform: "rotate(74deg)",
            transformOrigin: "0 14px",
          }}
        >
          Broadway
        </span>
        <span
          aria-hidden
          className={`${MAP_LABEL} text-ink-faint`}
          style={{
            left: pct(AVE_7 + 14, VIEW_W),
            top: pct(streetY(45) - 64, VIEW_H),
          }}
        >
          Times Sq
        </span>
        <span
          aria-hidden
          className={`${MAP_LABEL} font-bold text-vermilion`}
          style={{
            left: pct(TKTS_X + 24, VIEW_W),
            top: `calc(${pct(TKTS_Y, VIEW_H)} - 12px)`,
            opacity: filter !== null ? 0.18 : 1,
          }}
        >
          TKTS
        </span>
        <span
          aria-hidden
          className={`${MAP_LABEL} flex flex-col`}
          style={{
            left: pct(INSET_DOT.cx + 26, VIEW_W),
            top: `calc(${pct(INSET_DOT.cy, VIEW_H)} - 14px)`,
          }}
        >
          <b className="font-semibold text-ink">Vivian Beaumont</b>
          <span className="text-ink-faint">
            Lincoln Center, W 65th St · off the grid
          </span>
        </span>

        {/* Hover tip — HTML, not SVG text, so it renders at native size on
            top of the scaled map. Hidden in mobile mode (touch has no hover;
            the tap sheet carries this). */}
        {tip && (
          <div
            aria-hidden
            className="pointer-events-none absolute z-10 rounded-thumb border border-line bg-paper px-3 py-2 shadow-float mobile:hidden"
            style={{
              left: `${Math.min(88, Math.max(12, (tip.cx / VIEW_W) * 100))}%`,
              top: `${(tip.cy / VIEW_H) * 100}%`,
              transform: `translate(-50%, ${
                tip.flip ? "22px" : "calc(-100% - 18px)"
              })`,
              animation: "card-fade 150ms ease-out both",
            }}
          >
            <p className="whitespace-nowrap text-caption font-semibold text-ink">
              {tip.title}
            </p>
            <p
              className={`whitespace-nowrap text-caption ${
                tip.dark ? "text-ink-faint" : "text-ink-soft"
              }`}
            >
              {tip.line}
            </p>
            {tip.open && (
              <p className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-caption font-semibold text-sage-ink">
                <span className="size-1.5 rounded-full bg-sage-ink" />
                Entry window open
              </p>
            )}
          </div>
        )}
        </div>
        </div>
      </div>

      {/* Theater card */}
      <Sheet
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name ?? ""}
      >
        {selectedEntry && (
          <div className="mt-5">
            <p className="flex items-center gap-2 text-caption text-ink-soft">
              <MapPin className="size-4 shrink-0" strokeWidth={1.8} />
              <span>
                {selectedEntry.theater.address} · {selectedEntry.theater.owner}{" "}
                · ~{selectedEntry.theater.capacity.toLocaleString()} seats ·{" "}
                <a
                  href={ibdbUrl(selectedEntry.theater)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2"
                >
                  IBDB
                </a>
              </span>
            </p>

            {selectedEntry.show ? (
              <>
                <div className="mt-4 flex items-center gap-4">
                  <Poster
                    show={selectedEntry.show}
                    shape="wide"
                    className="w-[120px] rounded-[3px]"
                    sizes="120px"
                  />
                  <div className="min-w-0">
                    <h3 className="text-title">{selectedEntry.show.title}</h3>
                    <p className="mt-1 text-body text-ink-soft">
                      {selectedEntry.show.tier} · {selectedEntry.show.genre}
                    </p>
                  </div>
                </div>

                {(() => {
                  const official = officialTicketsForShow(
                    selectedEntry.show.slug,
                  );
                  return official ? (
                    <a
                      href={official.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-seller-link="district"
                      data-show={selectedEntry.show.slug}
                      data-platform={official.provider}
                      className="mt-4 flex h-12 items-center justify-between rounded-full bg-cream px-4 text-body font-semibold transition-transform duration-150 active:scale-[0.98]"
                    >
                      Buy at {official.provider}
                      <ExternalLink
                        className="size-4 text-ink-soft"
                        strokeWidth={2}
                      />
                    </a>
                  ) : (
                    <p className="mt-4 text-caption text-ink-soft">
                      Tickets at the {TICKETER_LABELS[
                        selectedEntry.theater.ticketer
                      ].toLowerCase()}
                      .
                    </p>
                  );
                })()}

                {selectedEntry.statuses.length > 0 && (
                  <div className="mt-4 divide-y divide-line rounded-card bg-inset px-4">
                    {selectedEntry.statuses.map((s, i) => (
                      <div
                        key={i}
                        className="flex items-baseline justify-between py-3"
                      >
                        <span className="text-body">
                          {s.kind} ·{" "}
                          <b className="font-semibold">${s.price}</b>
                        </span>
                        <span
                          className={`text-caption ${
                            s.live
                              ? "font-semibold text-sage-ink"
                              : "text-ink-soft"
                          }`}
                        >
                          {s.line}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <Link
                  href={`/shows/${selectedEntry.show.slug}`}
                  className="mt-5 flex h-14 w-full items-center justify-center rounded-full bg-vermilion text-body font-semibold text-white transition-[background-color,transform] duration-150 active:scale-[0.98] active:bg-vermilion-pressed"
                >
                  View show page
                </Link>
              </>
            ) : (
              <p className="mt-5 text-body text-ink-faint">
                Dark — no production currently listed. Tickets here sell
                through {TICKETER_LABELS[selectedEntry.theater.ticketer]}{" "}
                when one opens.
              </p>
            )}
          </div>
        )}
      </Sheet>

      <TktsBoardSheet open={tktsOpen} onClose={() => setTktsOpen(false)} />
    </div>
  );
}
