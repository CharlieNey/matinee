# Catalog re-check, December 1, 2026

Branch `data-check-2`, five commits (four data, one report), not merged. Nothing on the live site
has changed yet.

**In short:** the rows that were already in the catalog held up. All 42
checked rows still match their official pages. Two facts changed: Two
Strangers closed, and Galileo changed its box-office hours. The bigger gap
was missing shows: six Broadway shows are playing now and weren't in the
catalog, so the map showed their theatres as dark. They are added on this
branch.

| | Before | After |
|---|---|---|
| Shows | 58 (37 running) | 64 (42 running) |
| Program rows | 59 | 65 |
| Checked rows | 42, dated Nov 27 | 47, dated Dec 1 |
| Unverified rows | 17 | 18 (17 carried over, 1 new) |

## 1. What changed

| Show | What | Old | New | Source | Commit |
|---|---|---|---|---|---|
| Two Strangers (Carry a Cake Across New York) | Status | Running at the Longacre; shown on the board at $89 | Closed on Broadway 2026-11-29 (`closedOn`) | [twostrangersmusical.com/tickets](https://twostrangersmusical.com/tickets/) has no Longacre dates left. It now lists an Off-Broadway run at New World Stages from March 22, 2027. Broadway.com, New York Theatre Guide and TheaterMania reported the Nov 29 closing. | `d7b5966` |
| Galileo | Box-office hours for the $45 rush | Mon–Sat 10 AM–6 PM, closed Sunday | Mon–Sat 10 AM–8 PM, Sun noon–6 PM | [galileomusical.com/tickets](https://galileomusical.com/tickets/) | `3993e9f` |
| Wicked | Rush row's source link | wickedthemusical.com/faq/ | [wickedthemusical.com/faqs/](https://wickedthemusical.com/faqs/) (the site moved the page; the facts are the same) | — | `32a1a8a` |
| 42 checked rows | Checked date | 2026-11-27 | 2026-12-01 | Each row's own source, re-read today | `32a1a8a` |
| 17 unverified rows | Checked date | 2026-11-27 | **Still 2026-11-27.** I re-read every one today and none could be confirmed, so their date did not move (see section 4). | — | `32a1a8a` |

### Six shows added (`70737bb`)

Each theatre and closing date comes from the show's own site. For the three
Shubert houses, [shubert.nyc/theatres](https://shubert.nyc/theatres/) also
lists the show as "Now playing". The face value, shown as "$X at the box
office", is TDF's lowest full price, rounded down. That is the same rule
used for the shows added on Nov 11.

| Show | Theatre | Final performance | Face value | First preview (TDF) | Official site |
|---|---|---|---|---|---|
| Downstate | Booth | Feb 14, 2027 ("Must End February 14") | $71 | Oct 22 | [downstateonbroadway.com](https://www.downstateonbroadway.com/) |
| The Fantasticks | Hayes | Feb 7, 2027 (the site's calendar ends then; TDF agrees) | $94 | Oct 22 | [2st.com/shows/the-fantasticks](https://2st.com/shows/the-fantasticks) |
| Here There Are Blueberries | Ethel Barrymore | Jan 10, 2027 ("thru January 10 only") | $49 | Nov 2 | [herethereareblueberries.com/tickets](https://www.herethereareblueberries.com/tickets) |
| It's a Wonderful Life: A Live Radio Play | Broadhurst | Jan 3, 2027 ("thru January 3 only") | $58 | Nov 4 | [wonderfulliferadioplay.com](https://wonderfulliferadioplay.com/) |
| Now You See Me Live | Al Hirschfeld | Jan 3, 2027 ("through January 3 only") | $50 | Nov 11 | [broadway.nowyouseemelive.com](https://broadway.nowyouseemelive.com/) |
| Blue Man Group: A New Holiday Surprise | Lunt-Fontanne | Jan 3, 2027 ("Until Jan 3, 2027") | $65 | Nov 12 | [blueman.com (New York page)](https://www.blueman.com/usa/new-york/holiday-tour/buy-tickets) |

New program rows. I only added a row where the show's own page states the
seller, the price and the window:

| Show | Row | Status | What the page says |
|---|---|---|---|
| Here There Are Blueberries | Telecharge lottery, $49 | Checked | Entries from midnight the day before; drawings at 10 AM and 3 PM; up to 2 |
| It's a Wonderful Life | Telecharge lottery, $49 | Checked | Midnight to 3 PM the day before; drawings at 10 and 3; 5 hours to claim; up to 2; fees included |
| It's a Wonderful Life | Telecharge digital rush, $49 | Checked | From 11 AM on the day; up to 2; fees included |
| It's a Wonderful Life | Box-office rush, $49 | Checked | When the box office opens; up to 2; box office Mon–Sat 10–8, Sun 12–6 |
| Downstate | Box-office rush, $49 | Checked | When the box office opens; up to 2; ages 17 and up; box office Tue–Sat 10–8, Sun 12–6 |
| Downstate | Telecharge lottery, $49 | **Unverified** | Drawings at 10 AM and 3 PM the day before, 5 hours to claim, up to 2. The page doesn't say when entries open. |

One judgment call to know about: It's a Wonderful Life is a holiday run, and
its schedule changes from week to week. On its calendar (Dec 1–Jan 3), only
Tuesday, Wednesday, Saturday and Sunday have a show every week. Its three
rows therefore cover only those days, plus the day before each for the
lottery. On Mondays, Thursdays and Fridays, the site may miss a real window
but will never announce one for a day with no show.

## 2. Hand-check list for Charlie (18 rows)

Each of these needs a page that automation doesn't open (Telecharge,
Broadway Direct, Lucky Seat or TodayTix), or a fact no web page publishes.
To confirm a row, follow GO-LIVE step 9: fix any fact that differs, change
`unverified(...)` to `checked(...)` with the page that confirmed it, then
run `npx vitest run src/lib`.

| # | Row | What's in doubt | Open this |
|---|---|---|---|
| 1 | 860: Telecharge lottery, $59 | When entries open and close | https://rush.telecharge.com/ |
| 2 | 860: Telecharge digital rush, $59 | When it opens on the day | https://rush.telecharge.com/ |
| 3 | 860: Imperial box-office rush, $59 | Box-office hours (no page publishes them) | Telecharge, 212-239-6200, or the Imperial box office at 249 W 45th St |
| 4 | Aladdin: Broadway Direct lottery | All terms. TDF says $35, 9 AM–3 PM the day before, 60 minutes to pay. | https://lottery.broadwaydirect.com/show/aladdin/ |
| 5 | The Lion King: Broadway Direct lottery | All terms. TDF says $35, 9 AM–3 PM the day before, up to 2. | https://lottery.broadwaydirect.com/show/the-lion-king/ |
| 6 | The Book of Mormon: Lucky Seat lottery | Whether it still runs. TDF says $45, enter by 10:30 AM the day before. | https://www.luckyseat.com/shows/thebookofmormon-newyork |
| 7 | The Book of Mormon: TodayTix digital rush | Whether it still runs | https://www.todaytix.com/nyc/shows/127-the-book-of-mormon-on-broadway |
| 8 | Chicago: box-office rush, $49 | The show's site doesn't mention it (TDF does) | Ambassador box office, 219 W 49th St; TDF: https://www.tdf.org/shows/1581/Chicago |
| 9 | Chicago: standing room, $27 | Same | Same |
| 10 | Hadestown: Lucky Seat lottery, $49 | Entry deadline (TDF says 10:30 AM on the day, and $47.50) | https://www.luckyseat.com/shows/hadestown-newyork |
| 11 | Maybe Happy Ending: Telecharge lottery, $20.64 | Which performances; when entries open | https://rush.telecharge.com/ |
| 12 | Operation Mincemeat: $49 daily lottery | Whether it's live. The home page shows a $49 sign-up, but the tickets page and FAQ still say "Be the first to hear". | https://operationbroadway.com/#daily |
| 13 | Operation Mincemeat: Golden box-office rush, $49 | Box-office hours | Telecharge, 212-239-6200 (printed on operationbroadway.com), or the Golden box office |
| 14 | Paranormal Activity: August Wilson box-office rush, $40 | Box-office hours | Audience Services (888) 811-5040 (printed on paranormalbroadway.com) |
| 15 | The Rocky Horror Show: TodayTix lottery, $30 | Entry window | https://www.todaytix.com/nyc/shows/43905-the-rocky-horror-show-on-broadway |
| 16 | Wanted: lottery, $45 | Where to enter: the site still names no seller (TDF says Telecharge) | https://rush.telecharge.com/ |
| 17 | Perfect Crime: TodayTix digital rush, $35 | Price and time | https://www.todaytix.com/nyc/shows/1299-perfect-crime |
| 18 | Downstate: Telecharge lottery, $49 (new) | When entries open | https://rush.telecharge.com/ |

### Programs I found but did not add

You may want some of these. Each one is left out for a stated reason, not
missed.

- **A Few Good Men (LCT):** a $32 student rush, one ticket, starting two
  hours before each performance at the box office
  ([lct.org](https://www.lct.org/shows/a-few-good-men/)). The window
  depends on curtain time, and the catalog's schedules use fixed clock
  times. LCT also sells LincTix (its under-35 membership).
- **The Fantasticks (Second Stage):** a $25 student rush two hours before
  curtain, a TodayTix rush at 9 AM with no price given, and $30 Under 30
  with a promo code ([2st.com](https://2st.com/visit/rush-30-under-30)).
- **Now You See Me Live:** TDF lists a $42 Lucky Seat lottery, a $42
  TodayTix rush at 9 AM and a $42 box-office rush. The show's own site
  mentions none of them.
- **Blue Man Group:** TDF lists a $35 Broadway Direct lottery (opens 48
  hours before the show, closes 24 hours before, 60 minutes to pay, up to
  4) and a $40 box-office rush. The show's own site mentions neither.
- **860:** a $99 digital cancellation line for sold-out shows. The catalog
  has no kind for this.
- **Much Ado About Nothing:** $25 student tickets with a code
  (JLCSTUDENT), bought in advance for select performances. This isn't a
  rush.
- **Here There Are Blueberries:** $10 student tickets at the box office for
  listed performances only.
- **Perfect Crime:** the site now also says rush tickets are sold at the box
  office on the day, but gives no price.

## 3. Openings, previews and closings

**Openings since Nov 27:** Inter Alia opens tonight (Dec 1), and Galileo
opens Dec 6. Both are already in the catalog with checked rows.

**Starting soon (not added; none has begun performances):**
- *Dolly: A True Original Musical*, at the St. James. Its site says
  "Broadway previews begin this December", and the news reports give Dec 7.
  Add it once it starts, and only add rows its own site states.
- *Awake and Sing!*, at the Samuel J. Friedman (Manhattan Theatre Club),
  "On Broadway December 15" (manhattantheatreclub.com).
- *Midnight in the Garden of Good and Evil*: BroadwayWorld lists previews
  from Dec 31. I couldn't confirm that on any official page.
- Two Strangers returns Off-Broadway at New World Stages from March 22,
  2027.

**Theatres that are dark today:** Longacre (since Nov 29), Majestic
(*Purple Rain* coming), St. James (until *Dolly*), Samuel J. Friedman (until
Dec 15), and Todd Haimes (*The Imaginary Invalid* closed Nov 22, per
roundabouttheatre.org). The map now shows these five as dark, which is
correct.

**Closing in the next six weeks (through Jan 12):**
- **Jan 3:** & Juliet, SIX, Stranger Things, It's a Wonderful Life, Now You
  See Me Live, Blue Man Group
- **Jan 10:** A Few Good Men, Much Ado About Nothing, Here There Are
  Blueberries
- Just after: Buena Vista Social Club and Other Desert Cities (Jan 17), and
  Gazillion Bubble Show's holiday run (Jan 18)

Each date is on the show's own site and in `FINAL_PERFORMANCES`. When a date
passes, set the show's `closedOn`.

**Rumours that turned out wrong:** Playbill's closings list (seen only in
search results) put Rocky Horror at Jan 10, and Oh, Mary! and Schmigadoon
around Jan 17. None of that holds. Rocky Horror has extended (tickets on
sale through May 30, 2027). Oh, Mary! runs through July 10, 2027; Jan 17 is
Bowen Yang's last show. Schmigadoon has extended into April 2027. Nothing
changed for these three.

## 4. Confirmed unchanged

For every running show, the theatre and the closing date (or its absence)
match the show's own site. These rows were re-read today and match word for
word, so their checked date is now Dec 1:

| Show | Rows confirmed |
|---|---|
| A Few Good Men | Lottery $49 (LCT) |
| & Juliet | TodayTix rush $49, box-office rush $49, standing room $45, box-office hours |
| Buena Vista Social Club | Lottery $49, rush $45 |
| Galileo | Lottery $45 (the rush is listed above as changed) |
| The Great Gatsby | Lottery $45, rush $40, student rush $25 |
| Hadestown | Standing room $39 |
| Hamilton | $10 lottery (Friday–Thursday) |
| Harry Potter and the Cursed Child | Friday Forty $40 |
| Inter Alia | Lottery $45, rush $45 |
| Just in Time | Rush $40 |
| The Lost Boys | Lottery $45 (7 AM–2 PM), rush $45 |
| Maybe Happy Ending | Rush $49, standing room $42 |
| MJ | Lottery $49 (9 AM–3 PM) |
| Much Ado About Nothing | Lottery $49 |
| Oh, Mary! | Lottery $47, rush $43 |
| Other Desert Cities | Lucky Seat lottery $49, TodayTix rush $49 |
| The Outsiders | Lottery $49, rush $45 |
| Paranormal Activity | TodayTix rush $40 |
| The Rocky Horror Show | Rush $30 |
| Schmigadoon! | Lottery $45 (10 AM–2 PM), rush $40 |
| SIX | Lottery $45 (9 AM–6 PM), standing room $49 |
| Stranger Things: The First Shadow | Lottery $45 (7 AM–2 PM), rush $40 |
| Wanted | Rush from $55 |
| Wicked | Rush $45, lottery $55 |
| Little Shop of Horrors | Lottery $45, two days ahead |
| The Play That Goes Wrong | Lottery $35, two days ahead |

Shows with no rows, confirmed as still running: Aladdin (New Amsterdam),
The Lion King (Minskoff), Chicago (Ambassador), The Book of Mormon
(O'Neill), Gazillion Bubble Show (holiday run through Jan 18), Accomplice
(Greenwich Village) and Drunk Shakespeare (The Ruby).

**Drunk Shakespeare needs a decision from you.** The Ruby is running *Drunk
Christmas Carol* through Jan 3, then *Drunk Romeo & Juliet* from Jan 7. The
company's NYC show continues, but under seasonal titles. I left the entry
as it is.

## 5. What couldn't be checked, and why

- **18 program rows** (section 2) couldn't be confirmed:
  - In 12, the missing fact is only on a seller's page: Telecharge,
    Broadway Direct, Lucky Seat or TodayTix. Their terms bar automated
    access, so I didn't open them.
  - In 3, it's a box office's hours, which no page publishes (860,
    Mincemeat, Paranormal).
  - In 2 (Chicago's rush and standing room), only TDF mentions the program.
  - In 1 (Mincemeat's lottery), the show's own site contradicts itself.

  The official pages for the 17 carried-over rows say the same today as on
  Nov 27.
- **Their dates stay at Nov 27.** That means `/api/health` will report the
  catalog as stale from noon ET on **Dec 11**, the same date the next
  re-check is already due. If you would rather they read "Checked Dec 1",
  change the one line `on = UNVERIFIED_AS_OF` in `unverified()` to
  `on = LAST_VERIFIED`. The checked rows go stale on Dec 15.
- **Face values ("$X at the box office") of the older shows were not
  re-checked.** They predate the TDF-lowest-price rule and don't follow it.
  For example, TDF's lowest full price today is $64.50 for Aladdin (we show
  $89), $65.75 for The Book of Mormon (we show $119) and $74.50 for Chicago
  (we show $79). These are anchors, not ticket offers, but someone could
  query them.
- **`officialTickets.ts`** (the "Buy official tickets" links, dated July 15)
  points at seller pages, so I didn't check it. Two Strangers' link no
  longer shows anyway, because the show is closed.
- **playbill.com was not fetched.** Its robots.txt disallows Anthropic's
  crawlers. I used search-result snippets only as leads and confirmed every
  fact on an official page.

## How the check was done

- I read each show's own site: the tickets, lottery, rush and FAQ pages
  named as each row's `source`, plus the home page for run dates. TDF show
  pages and shubert.nyc served as cross-checks, and LCT, Second Stage,
  Manhattan Theatre Club and Roundabout pages covered the nonprofit houses.
- Fetches were plain GET requests, one every 1.2 seconds, with an honest
  user agent. A deny-list checked every redirect hop and blocked Broadway
  Direct, Telecharge, Lucky Seat, TodayTix, ATG Tickets, Ticketmaster,
  SeatGeek, Criterion, Playbill and IBDB.
- Some pages build their FAQ in JavaScript (860, Chicago, Hadestown,
  Paranormal), and two refuse plain requests (Aladdin, The Lion King). I
  read those in a real Chromium window through Playwright, with the same
  deny-list and navigation limited to the show's own domain. agent-browser
  crashed with "os error 35", as it did on Nov 27.
- No logins, no forms and no clicks on entry buttons. Nothing was written to
  the live site or its database.
- `npm run lint`, `npm run typecheck` and `npm run test` (163 tests) all
  pass. Three tests in `calendar.test.ts` and `showAnswer.test.ts` pinned
  the Nov 27 date; they now expect Dec 1. A local dev server on port
  3103 rendered the new show pages and the closed Two Strangers page
  correctly, and was then stopped.
