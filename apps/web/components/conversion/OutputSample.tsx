/**
 * What each project hands over, drawn with made-up data. The layout follows the
 * matching case study: its columns, its report sections, its order rules. The
 * values never do, because the real ones belong to clients.
 */
import { Check } from "lucide-react";
import type { ComponentType, CSSProperties, ReactNode } from "react";

import { siteTheme } from "@/lib/constants/appDetails";
import { cn } from "@workspace/ui/lib/utils";

export type SampleKind = "sheet" | "report" | "order";

/**
 * Documents are light in both modes. A theme class without `dark` brings back
 * the light colors of the active theme for everything inside it.
 */
const PAPER = `theme-${siteTheme} bg-card text-card-foreground`;

const SAMPLES: Record<
  SampleKind,
  { Drawing: ComponentType; label: string; caption: string }
> = {
  sheet: {
    Drawing: Sheet,
    label:
      "A spreadsheet with a currency pair, date, term, bid, ask and mid price in each row. The newest three rows are marked as added from one screenshot.",
    caption: "Sample with made-up numbers.",
  },
  report: {
    Drawing: Report,
    label:
      "A report page with a chart of visits by source and a few first notes. An editor has left a comment on one of the notes.",
    caption: "Sample with made-up numbers.",
  },
  order: {
    Drawing: Order,
    label:
      "An order for pickup. The pizza was changed from large to medium, an extra that is not on the menu was left out, and the caller confirmed the total.",
    caption: "Sample with made-up details.",
  },
};

export function OutputSample({ kind }: { kind: SampleKind }) {
  const { Drawing, label, caption } = SAMPLES[kind];
  return (
    <figure className="@container">
      {/* Keeps the made-up values out of search result snippets. */}
      <div role="img" aria-label={label} data-nosnippet="">
        <Drawing />
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}

type Rate = [
  pair: string,
  date: string,
  term: string,
  bid: number,
  ask: number,
];

const EARLIER_RATES: Rate[] = [
  ["EUR/USD", "3 Nov", "1M", 14.2, 14.4],
  ["EUR/USD", "3 Nov", "3M", 43.1, 43.5],
  ["EUR/USD", "3 Nov", "6M", 86.9, 87.6],
];
const NEW_RATES: Rate[] = [
  ["USD/JPY", "4 Nov", "1M", -8.6, -8.4],
  ["USD/JPY", "4 Nov", "3M", -25.9, -25.6],
  ["USD/JPY", "4 Nov", "6M", -52.4, -51.9],
];
/** One tab for each kind of screenshot in the case study. */
const TABS = [
  "Forward points",
  "Curves",
  "Spots",
  "Volatility",
  "Inflation",
  "Seasonality",
];
const FIRST_ROW = 118;
const FIRST_NEW_ROW = FIRST_ROW + EARLIER_RATES.length;
const EMPTY_ROW = FIRST_NEW_ROW + NEW_RATES.length;

const rate = (value: number) => value.toFixed(2).replace("-", "−");

function Sheet() {
  return (
    <div
      className={cn(
        PAPER,
        "overflow-hidden rounded-lg border text-[0.8125rem] shadow-xl",
      )}
    >
      <SheetRow
        className="h-6 bg-muted text-xs text-muted-foreground *:justify-center"
        cells={["", "A", "B", "C", "D", "E", "F"]}
      />
      <SheetRow
        className="border-b-2 font-semibold"
        cells={["1", "Pair", "Date", "Term", "Bid", "Ask", "Mid"]}
      />
      {EARLIER_RATES.map((row, index) => (
        <RateRow key={row[2]} number={FIRST_ROW + index} row={row} />
      ))}
      <div className="relative">
        {NEW_RATES.map((row, index) => (
          <RateRow key={row[2]} number={FIRST_NEW_ROW + index} row={row} />
        ))}
        <div className="absolute inset-y-0 left-9 right-0 bg-primary/8 outline-2 -outline-offset-2 outline-primary">
          <span className="absolute right-0 top-full bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
            Added from one screenshot
          </span>
        </div>
      </div>
      <SheetRow cells={[String(EMPTY_ROW), "", "", "", "", "", ""]} />
      <div className="flex gap-1 overflow-hidden whitespace-nowrap bg-muted px-9 text-xs text-muted-foreground">
        {TABS.map((tab, index) => (
          <span
            key={tab}
            className={cn(
              "px-3 py-2.5",
              index === 0 && "bg-card font-semibold text-primary",
            )}
          >
            {tab}
          </span>
        ))}
      </div>
    </div>
  );
}

function RateRow({ number, row }: { number: number; row: Rate }) {
  const [pair, date, term, bid, ask] = row;
  return (
    <SheetRow
      className="tabular-nums"
      cells={[
        String(number),
        pair,
        date,
        term,
        rate(bid),
        rate(ask),
        rate((bid + ask) / 2),
      ]}
    />
  );
}

/** Narrow sheets hide the date, and the narrowest also hide the mid price. */
function SheetRow({
  cells,
  className,
}: {
  cells: string[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid h-7 grid-cols-[2.25rem_1.3fr_0.8fr_1fr_1fr] border-b @[20rem]:grid-cols-[2.25rem_1.3fr_0.8fr_1fr_1fr_1fr] @[26rem]:grid-cols-[2.25rem_1.3fr_1fr_0.8fr_1fr_1fr_1fr]",
        className,
      )}
    >
      {cells.map((cell, index) => (
        <span
          key={index}
          className={cn(
            "flex min-w-0 items-center border-r px-1.5 last:border-r-0 @[30rem]:px-2.5",
            index === 0 &&
              "justify-center bg-muted text-xs font-normal text-muted-foreground",
            index === 2 && "hidden @[26rem]:flex",
            index > 3 && "justify-end",
            index === 6 && "hidden @[20rem]:flex",
          )}
        >
          {cell}
        </span>
      ))}
    </div>
  );
}

const SOURCES = [
  { name: "Search", october: 5500, november: 6200 },
  { name: "Direct", october: 3000, november: 2900 },
  { name: "Email", october: 1400, november: 1900 },
  { name: "Social", october: 1300, november: 1100 },
];
const SCALE = 7000;
/** Gray that stays 3:1 on white. Solid, so grid lines do not show through. */
const LAST_MONTH =
  "bg-[color-mix(in_oklab,var(--muted-foreground)_80%,var(--card))]";
const TICKS = [0, 2000, 4000, 6000];
const count = (value: number) => value.toLocaleString("en");

function Report() {
  const [search] = SOURCES;
  const growth = Math.round((search.november / search.october - 1) * 100);
  return (
    <div className="@[30rem]:pr-20">
      <div
        className={cn(
          PAPER,
          "relative z-10 rounded-t-lg border border-b-0 px-6 pt-6 @[30rem]:px-8",
        )}
      >
        <p className="text-lg font-semibold leading-tight">
          Search and traffic report
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          1–30 November, compared with October
        </p>
        <VisitsChart />
        <p className="mt-4 text-sm font-semibold">First notes</p>
        <div className="relative mt-1 text-[0.8125rem] leading-5">
          <p>Search brought {growth}% more visits than in October.</p>
          <p className="w-fit bg-primary/15">
            Two new guides may explain the rise.
          </p>
          <div className="ml-auto mt-2 w-fit rounded-lg border bg-card px-3 py-2 text-xs shadow-xl @[30rem]:absolute @[30rem]:-right-28 @[30rem]:-top-2 @[30rem]:w-38">
            <p className="font-semibold text-primary">Editor</p>
            <p>Check this before it goes out.</p>
          </div>
        </div>
      </div>
      {/* The report goes on below the edge. The overlap hides the seam, which
          is a dark line where a screen scaling of 150% splits a pixel. */}
      <p
        className={cn(
          PAPER,
          "-mt-0.5 border-x px-6 pb-3 pt-4.5 text-sm font-semibold [mask-image:linear-gradient(#000,transparent)] @[30rem]:px-8",
        )}
      >
        Top searches
      </p>
    </div>
  );
}

function VisitsChart() {
  return (
    <>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="text-sm font-semibold">Visits by source</p>
        <p className="flex gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <i className={cn("size-2 rounded-[2px]", LAST_MONTH)} />
            October
          </span>
          <span className="flex items-center gap-1.5">
            <i className="size-2 rounded-[2px] bg-primary" />
            November
          </span>
        </p>
      </div>
      <div className="relative ml-9 mt-2 h-26 text-[0.6875rem] text-muted-foreground">
        {TICKS.map((tick) => (
          <span
            key={tick}
            className="absolute inset-x-0 border-t"
            style={{ bottom: share(tick) }}
          >
            <span className="absolute -left-9 w-7 -translate-y-1/2 text-right tabular-nums">
              {count(tick)}
            </span>
          </span>
        ))}
        <div className="absolute inset-0 flex justify-around">
          {SOURCES.map(({ name, october, november }, index) => (
            <div key={name} className="flex items-end gap-0.5">
              <Column value={october} className={LAST_MONTH} />
              <Column value={november} className="bg-primary">
                {index === 0 ? count(november) : null}
              </Column>
            </div>
          ))}
        </div>
      </div>
      <div className="ml-9 mt-1.5 flex justify-around text-[0.6875rem] text-muted-foreground">
        {SOURCES.map(({ name }) => (
          <span key={name} className="w-[2.625rem] text-center">
            {name}
          </span>
        ))}
      </div>
    </>
  );
}

const share = (value: number) => `${(value / SCALE) * 100}%`;

function Column({
  value,
  className,
  children,
}: {
  value: number;
  className: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn("relative w-5 rounded-t-[4px]", className)}
      style={{ height: share(value) }}
    >
      {children ? (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 pb-0.5 font-semibold text-card-foreground">
          {children}
        </span>
      ) : null}
    </span>
  );
}

type OrderLine = {
  count?: number;
  name: string;
  note?: ReactNode;
  price: number;
};

const ORDER: OrderLine[] = [
  {
    count: 1,
    name: "Margherita",
    note: (
      <>
        <s>large</s> medium
      </>
    ),
    price: 14,
  },
  { name: "with olives", price: 1.5 },
  { count: 2, name: "Garlic bread", price: 9 },
  { count: 1, name: "Lemonade", price: 3 },
];

const dollars = (value: number) => `$${value.toFixed(2)}`;

/** Two half circles cut out of the edges, where the ticket tears. */
const NOTCHES: CSSProperties = {
  maskImage: ["--notch-a", "--notch-b"]
    .map((at) => `radial-gradient(circle 9px at var(${at}), #0000 97%, #000)`)
    .join(),
  maskComposite: "intersect",
};

function Order() {
  const total = ORDER.reduce((sum, line) => sum + line.price, 0);
  return (
    // The shadow follows the notches only from outside the mask.
    <div className="drop-shadow-[0_0_1px_rgb(0_0_0/0.4)]">
      <div
        className={cn(
          PAPER,
          "grid rounded-xl [--notch-a:0_calc(100%_-_6rem)] [--notch-b:100%_calc(100%_-_6rem)] @[30rem]:grid-cols-[minmax(0,1fr)_10.5rem] @[30rem]:[--notch-a:calc(100%_-_10.5rem)_0] @[30rem]:[--notch-b:calc(100%_-_10.5rem)_100%]",
        )}
        style={NOTCHES}
      >
        <div className="p-6">
          <p className="text-lg font-semibold leading-tight">Pickup for Sam</p>
          <div className="mt-4 space-y-1.5 text-sm">
            {ORDER.map(({ count: number, name, note, price }) => (
              <p key={name} className="flex gap-3 tabular-nums">
                <span className="w-3 text-muted-foreground">{number}</span>
                <span
                  className={cn("grow", !number && "text-muted-foreground")}
                >
                  {name}
                  {note ? (
                    <span className="text-muted-foreground">, {note}</span>
                  ) : null}
                </span>
                <span>{dollars(price)}</span>
              </p>
            ))}
          </div>
          <p className="mt-4 text-balance border-t pt-3 text-xs leading-5 text-muted-foreground">
            Also asked for truffle oil. It isn’t on the menu, so it was left
            out.
          </p>
        </div>
        <div className="flex h-24 items-center justify-between gap-4 border-t border-dashed border-input px-6 @[30rem]:h-auto @[30rem]:flex-col @[30rem]:items-start @[30rem]:justify-center @[30rem]:border-l @[30rem]:border-t-0 @[30rem]:px-5">
          <div>
            <p className="text-sm text-muted-foreground">Total</p>
            <p className="text-3xl font-semibold tracking-tight">
              {dollars(total)}
            </p>
          </div>
          <p className="flex items-start gap-1.5 text-sm font-medium leading-5 text-primary">
            <Check className="mt-0.5 size-4 shrink-0" strokeWidth={3} />
            <span>
              Read back
              <br />
              and confirmed
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
