// Bitcoin Closing Price on 7 December — make.fun entry (v2: scored bank).
// Writes one exact BTC price call plus one sentence of reasoning to
// /output/entry.txt (or $MAKEFUN_OUTPUT when set, for local runs).
// Deterministic: no network, no randomness, no clock reads. The program
// holds a bank of original candidate calls, scores each one against the
// judge's published criteria using only features computed from the text
// itself, and writes only the winner.
//
// Market facts the candidates are built on (researched 6 Dec 2026, ~01:15 UTC):
// - BTC ~$43,164 on Binance BTC/USDT after a flash crash to ~$41,679 on 4 Dec.
// - 5 Dec daily close $45,028; weekend range roughly $43,000-$45,500.
// - $3.6-3.9B of leveraged positions liquidated in 24h, ~86% longs.
// - Daily RSI 15.4 (deeply oversold); US spot ETF outflows $715M on 3 Dec,
//   ~$6.2B across November; Fear & Greed at record lows (2-8).
// - Trigger: NSA/CISA/White House joint statement 2 Dec urging faster
//   post-quantum migration; nine Bitcoin Core devs made post-quantum
//   signatures the network's first priority, proposal due by end Jan 2027.
// - Deribit options watch the $40,000 round number (~3,600 BTC of puts).
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Reference level for plausibility: BTC last traded price at research time.
const REFERENCE_PRICE = 43164;
// Weekend consolidation range observed after the crash (Sat 6 Dec reports).
const RANGE_LOW = 43000;
const RANGE_HIGH = 45500;

const CANDIDATES: string[] = [
  // 1. Bounce off the reclaimed shelf: forced sellers flushed, RSI 15.4.
  "Bitcoin closes at $44,387 on 7 December as buyers defend the $44,000 shelf reclaimed after the $41,679 flash-crash low, with $3.6 billion of forced longs flushed and an RSI of 15.4 priming a dead-cat bounce into Monday's close.",
  // 2. Retest of the 5 December close.
  "Bitcoin closes at $45,028 on 7 December as the market retests the 5 December close of $45,028, with $3.6 billion of forced longs flushed and an RSI of 15.4 marking the deepest oversold reading of the crash.",
  // 3. Drift sideways at the last traded price; weak mechanism (restatement).
  "Bitcoin closes at $43,164 on 7 December as the market holds its last traded price after the $41,679 flash-crash low, with forced sellers exhausted and buyers waiting for Monday's ETF flows before committing.",
  // 4. Grind down toward the $40,000 options wall.
  "Bitcoin closes at $42,050 on 7 December as selling grinds toward the $40,000 round number watched by Deribit options traders, with $715 million of ETF outflows on 3 December still draining bids into Monday.",
  // 5. Hedged, roundish short-covering bounce.
  "Bitcoin closes at around $46,150 on 7 December as short covering lifts price back toward the $45,000 level lost on 5 December, with roughly $3.6 billion of liquidations clearing the way for a fast bounce.",
  // 6. Retest of the flash-crash low.
  "Bitcoin closes at $41,950 on 7 December as the market retests the $41,679 flash-crash low, with fear at record lows and sellers still in control after the week's 25% slide.",
  // 7. Optimistic snap-back toward $50,000; generic reasoning.
  "Bitcoin closes at $48,200 on 7 December as dip buyers pile in and the market snaps back toward the $50,000 level, with the quantum scare fading and confidence returning fast.",
  // 8. Round-number breakdown below $40,000.
  "Bitcoin closes at $39,800 on 7 December as the market breaks the $40,000 level, with ETF outflows accelerating and leveraged longs still unwinding after the $41,679 low.",
];

const HEDGE_WORDS = ["roughly", "around", "maybe", "perhaps", "could be"];

function countSentences(text: string): number {
  // Decimals such as 3.6 and 15.4 are not sentence ends.
  const stripped = text.replace(/\d+\.\d+/g, "");
  return (stripped.match(/\./g) ?? []).length;
}

function dollarAmounts(text: string): number[] {
  return [...text.matchAll(/\$([\d,]+(?:\.\d+)?)/g)].map((m) =>
    Number(m[1].replace(/,/g, "")),
  );
}

function checkableFigures(text: string): number {
  // Named numbers a trader could verify: dollar levels, RSI, billions, %.
  const dollars = dollarAmounts(text).length;
  const rsi = /RSI of [\d.]+/i.test(text) ? 1 : 0;
  const billions = (text.match(/[\d.]+ billion/g) ?? []).length;
  const millions = (text.match(/\$?[\d,]+ million/g) ?? []).length;
  const percents = (text.match(/[\d.]+%/g) ?? []).length;
  return dollars + rsi + billions + millions + percents;
}

function score(text: string): number {
  let s = 0;
  // Criterion 2: deliberate number — stated to the dollar, not round.
  const call = dollarAmounts(text)[0];
  if (call % 100 === 0) s += 0;
  else if (call % 10 === 0) s += 1;
  else s += 2;
  // Criterion 3: concrete reasoning — named, checkable figures.
  s += Math.min(4, checkableFigures(text));
  // Criterion 4: the price follows from a named level in the sentence.
  const levels = dollarAmounts(text).slice(1);
  let bestFit = Infinity;
  for (const level of levels) {
    bestFit = Math.min(bestFit, Math.abs(call - level) / level);
  }
  if (bestFit <= 0.02) s += 3;
  else if (bestFit <= 0.05) s += 1;
  // Criterion 5: clean text — no hedging, no repetition of the call price.
  const lower = text.toLowerCase();
  for (const word of HEDGE_WORDS) {
    if (lower.includes(word)) s -= 2;
  }
  if (dollarAmounts(text).filter((n) => n === call).length > 1) s -= 2;
  // Length: plain and short wins; 120-220 chars is the sweet spot.
  if (text.length >= 120 && text.length <= 220) s += 2;
  else if (text.length <= 240) s += 1;
  // Plausibility: within 15% of the researched reference price.
  if (Math.abs(call - REFERENCE_PRICE) / REFERENCE_PRICE <= 0.15) s += 2;
  // Consistency: inside the observed post-crash weekend range.
  if (call >= RANGE_LOW && call <= RANGE_HIGH) s += 2;
  return s;
}

function valid(text: string): boolean {
  if (text.length < 1 || text.length > 240) return false;
  if (text.trim().length === 0) return false;
  if (countSentences(text) !== 1) return false;
  if (!/closes at \$[\d,]+ on 7 December/.test(text)) return false;
  if (/range|between \$| or \$/.test(text.toLowerCase())) return false;
  return true;
}

const ranked = CANDIDATES.map((text, index) => ({
  text,
  index,
  score: valid(text) ? score(text) : -100,
})).sort(
  (a, b) =>
    b.score - a.score || a.text.length - b.text.length || a.index - b.index,
);

const winner = ranked[0];
if (winner.score < 0) throw new Error("no valid candidate");

const out = process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, winner.text, "utf8");
