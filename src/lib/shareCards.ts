"use client";

import {
  POSTER_SRC,
  posterBands,
  showColor,
  showTitleColor,
} from "./posterStyle";
import { Show } from "./shows";

/**
 * Client-side share images (Phase 11): canvas-rendered PNGs in the DESIGN.md
 * language — cream paper, velvet ink, one crimson moment, poster art
 * doing the decorating. 1080×1350 (4:5), the format people actually post.
 */

const W = 1080;
const H = 1350;
// House Velvet palette (DESIGN.md §12) — share images match the app.
const CREAM = "#F5EFE3";
const PAPER = "#FFFFFF";
const INK = "#241418";
const INK_SOFT = "#8C7A7E";
const CRIMSON = "#A61E33";
const GOLD = "#C9A227";

const SANS =
  '-apple-system, "Segoe UI", "Helvetica Neue", Arial, sans-serif';

function font(weight: number, size: number): string {
  return `${weight} ${size}px ${SANS}`;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** First hex color in a CSS color/gradient string (poster bg gotcha). */
function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** The title face (Fraunces) as the page loaded it, for the title tiles. */
async function titleFamily(): Promise<string> {
  const family =
    getComputedStyle(document.documentElement)
      .getPropertyValue("--font-fraunces")
      .trim() || "Georgia";
  try {
    await document.fonts.load(`700 40px ${family}`);
  } catch {
    // The serif fallback below still draws.
  }
  return `${family}, Georgia, serif`;
}

/**
 * Poster tile, as in the app: the whole art, never cropped, on the colours
 * of the edges it leaves bare; or, without art, the title in Fraunces on a
 * colour from the show's palette.
 */
async function drawPoster(
  ctx: CanvasRenderingContext2D,
  show: Show,
  x: number,
  y: number,
  size: number,
) {
  const src = POSTER_SRC[show.slug];
  const img = src ? await loadImage(src) : null;

  ctx.save();
  roundRectPath(ctx, x, y, size, size, size * 0.07);
  ctx.clip();
  if (img) {
    const bands = posterBands(show.slug, 1);
    if (bands) {
      const [a, b] = bands.colors;
      ctx.fillStyle = a;
      if (bands.direction === "vertical") {
        ctx.fillRect(x, y, size, size / 2);
        ctx.fillStyle = b;
        ctx.fillRect(x, y + size / 2, size, size / 2);
      } else {
        ctx.fillRect(x, y, size / 2, size);
        ctx.fillStyle = b;
        ctx.fillRect(x + size / 2, y, size / 2, size);
      }
    }
    // Contain-fit: the whole image, centred.
    const scale = Math.min(size / img.width, size / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 2, dw, dh);
  } else {
    ctx.fillStyle = showColor(show);
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = showTitleColor(show);
    ctx.font = `700 ${Math.round(size * 0.12)}px ${await titleFamily()}`;
    ctx.textAlign = "left";
    // Set bottom-left like the app's tile: wrap, then lift by the line count.
    const pad = size * 0.08;
    const lineHeight = size * 0.125;
    const lines = measureLines(ctx, show.title, size - pad * 2, 4);
    const top = y + size - pad - (lines.length - 1) * lineHeight;
    lines.forEach((line, i) => ctx.fillText(line, x + pad, top + i * lineHeight));
  }
  ctx.restore();
}

/** Greedy word wrap into at most `maxLines` lines no wider than `maxWidth`. */
function measureLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const probe = line ? `${line} ${word}` : word;
    if (ctx.measureText(probe).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) return lines;
    } else {
      line = probe;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const probe = line ? `${line} ${word}` : word;
    if (ctx.measureText(probe).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines - 1) break;
    } else {
      line = probe;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, centerX, startY + i * lineHeight));
  return lines.length;
}

/** Brand footer: the ticket mark + wordmark, quiet. */
function drawBrand(ctx: CanvasRenderingContext2D, y: number) {
  const WORDMARK = "Matinee";
  const glyphW = 64;
  const gap = 20;
  ctx.font = font(800, 44);
  ctx.textAlign = "left";
  // Center the whole glyph + wordmark lockup as one unit.
  const tx = (W - (glyphW + gap + ctx.measureText(WORDMARK).width)) / 2;
  ctx.fillStyle = CRIMSON;
  roundRectPath(ctx, tx, y - 26, glyphW, 42, 10);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.arc(tx, y - 5, 9, 0, Math.PI * 2);
  ctx.arc(tx + glyphW, y - 5, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.fillText(WORDMARK, tx + glyphW + gap, y + 10);
}

function cardBase(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAPER;
  roundRectPath(ctx, 48, 48, W - 96, H - 96, 56);
  ctx.fill();
}

/* Ticket silhouette (DESIGN.md §13), drawn only in share images: 12px edge
   notches and a punch-hole perforation, ×~2.8 for the 1080px canvas.
   Exactly two states:
   torn (notches + punch-hole perforation) = attended, the diary stub;
   untorn (side notches only) = a ticket in hand, the lottery win. */
const TEAR_Y = 1128;
const NOTCH_R = 18;
const HOLE_R = 5;
const HOLE_STEP = 26;

function ticketBase(ctx: CanvasRenderingContext2D, torn: boolean) {
  ctx.fillStyle = PAPER;
  roundRectPath(ctx, 48, 48, W - 96, H - 96, 56);
  ctx.fill();
  ctx.save();
  // Punch the silhouette out of the paper, then lay the cream in behind —
  // the notches and holes are real cutouts, same as the CSS mask in-app.
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(48, TEAR_Y, NOTCH_R, 0, Math.PI * 2);
  ctx.moveTo(W - 48 + NOTCH_R, TEAR_Y);
  ctx.arc(W - 48, TEAR_Y, NOTCH_R, 0, Math.PI * 2);
  if (torn) {
    const inset = 48 + NOTCH_R + HOLE_STEP;
    for (let x = inset; x <= W - inset; x += HOLE_STEP) {
      ctx.moveTo(x + HOLE_R, TEAR_Y);
      ctx.arc(x, TEAR_Y, HOLE_R, 0, Math.PI * 2);
    }
  }
  ctx.fill();
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

async function renderToBlob(
  draw: (ctx: CanvasRenderingContext2D) => Promise<void>,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  await draw(ctx);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))),
      "image/png",
    ),
  );
}

const shareDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "long",
  day: "numeric",
  year: "numeric",
});

export function renderWinCard(options: {
  show: Show;
  kindLabel: string;
  price: number;
  /** False when the row is unverified: the card says so under the price. */
  vouched: boolean;
  date: Date;
}): Promise<Blob> {
  const { show, kindLabel, price, vouched, date } = options;
  return renderToBlob(async (ctx) => {
    // Untorn ticket: notches mark where the tear will go — you hold this
    // one, you haven't used it yet.
    ticketBase(ctx, false);
    await drawPoster(ctx, show, W / 2 - 250, 128, 500);

    ctx.textAlign = "center";
    ctx.fillStyle = GOLD;
    ctx.font = font(700, 40);
    ctx.fillText(`🎉  Won the ${kindLabel.toLowerCase()}`, W / 2, 730);

    ctx.fillStyle = INK;
    ctx.font = font(800, 64);
    wrapText(ctx, show.title, W / 2, 812, W - 240, 74, 2);

    ctx.font = font(800, 88);
    ctx.fillText(`$${price}`, W / 2, 1010);
    ctx.fillStyle = INK_SOFT;
    ctx.font = font(400, 40);
    // No face value: the catalog has no per-show source for it.
    if (!vouched) ctx.fillText("unverified price", W / 2, 1068);

    ctx.font = font(400, 34);
    ctx.fillText(shareDate.format(date), W / 2, 1190);

    drawBrand(ctx, 1254);
  });
}

export function renderStubCard(options: {
  show: Show;
  sentimentLine: string;
  thoughts: string | null;
  date: Date;
}): Promise<Blob> {
  const { show, sentimentLine, thoughts, date } = options;
  return renderToBlob(async (ctx) => {
    // Torn ticket, same silhouette as the in-app diary entry: the body
    // above the perforation, the stub (date + brand) below it.
    ticketBase(ctx, true);
    await drawPoster(ctx, show, W / 2 - 250, 128, 500);

    ctx.textAlign = "center";
    ctx.fillStyle = INK;
    ctx.font = font(800, 64);
    const titleLines = wrapText(ctx, show.title, W / 2, 730, W - 240, 74, 2);

    const afterTitle = 730 + titleLines * 74;
    ctx.fillStyle = GOLD;
    ctx.font = font(700, 40);
    ctx.fillText(sentimentLine, W / 2, afterTitle + 24);

    if (thoughts) {
      ctx.fillStyle = INK_SOFT;
      ctx.font = `italic 400 40px ${SANS}`;
      wrapText(ctx, `“${thoughts}”`, W / 2, afterTitle + 110, W - 280, 54, 3);
    }

    ctx.fillStyle = INK_SOFT;
    ctx.font = font(400, 34);
    ctx.fillText(shareDate.format(date), W / 2, 1190);

    drawBrand(ctx, 1254);
  });
}

export function renderWrappedCard(options: {
  stats: { label: string; value: string }[];
  shows: Show[];
  season: string;
}): Promise<Blob> {
  const { stats, shows, season } = options;
  return renderToBlob(async (ctx) => {
    cardBase(ctx);

    ctx.textAlign = "center";
    ctx.fillStyle = INK_SOFT;
    ctx.font = font(600, 36);
    ctx.fillText(season, W / 2, 150);
    ctx.fillStyle = INK;
    ctx.font = font(800, 76);
    ctx.fillText("A season at the theater", W / 2, 236);

    // Poster shelf (up to 5)
    const tiles = shows.slice(0, 5);
    const size = 168;
    const gap = 20;
    const total = tiles.length * size + (tiles.length - 1) * gap;
    let x = (W - total) / 2;
    for (const show of tiles) {
      await drawPoster(ctx, show, x, 300, size);
      x += size + gap;
    }

    // Stat rows
    let y = 590;
    for (const stat of stats) {
      ctx.textAlign = "left";
      ctx.fillStyle = INK_SOFT;
      ctx.font = font(400, 40);
      ctx.fillText(stat.label, 150, y);
      ctx.textAlign = "right";
      ctx.fillStyle = INK;
      ctx.font = font(800, 52);
      ctx.fillText(stat.value, W - 150, y);
      ctx.strokeStyle = "#E7E4E3";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(150, y + 36);
      ctx.lineTo(W - 150, y + 36);
      ctx.stroke();
      y += 108;
    }

    drawBrand(ctx, 1240);
  });
}

/** Share via the Web Share API when possible, otherwise download. */
export async function shareImage(
  blob: Blob,
  filename: string,
  title: string,
): Promise<"shared" | "downloaded"> {
  const file = new File([blob], filename, { type: "image/png" });
  if (
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({ files: [file], title });
      return "shared";
    } catch {
      // Cancelled or unsupported mid-flight — fall through to download.
    }
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return "downloaded";
}
