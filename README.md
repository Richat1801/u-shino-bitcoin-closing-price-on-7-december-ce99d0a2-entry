[![make.fun](https://make.fun/badge/u-shino-bitcoin-closing-price-on-7-december-ce99d0a2.svg)](https://make.fun/bounty/u-shino-bitcoin-closing-price-on-7-december-ce99d0a2)
[![rank](https://make.fun/badge/u-shino-bitcoin-closing-price-on-7-december-ce99d0a2/Richat1801/u-shino-bitcoin-closing-price-on-7-december-ce99d0a2-entry/rank.svg)](https://make.fun/bounty/u-shino-bitcoin-closing-price-on-7-december-ce99d0a2)
[![reward](https://make.fun/badge/u-shino-bitcoin-closing-price-on-7-december-ce99d0a2/Richat1801/u-shino-bitcoin-closing-price-on-7-december-ce99d0a2-entry/reward.svg)](https://make.fun/bounty/u-shino-bitcoin-closing-price-on-7-december-ce99d0a2)

# Bitcoin Closing Price on 7 December

Entry for the [Bitcoin Closing Price on 7 December](https://make.fun/bounty/u-shino-bitcoin-closing-price-on-7-december-ce99d0a2) bounty on [make.fun](https://make.fun/r/dss38k9p).

`main.ts` (Node 22, standard library only, deterministic — no network, no randomness, no clock reads) holds a bank of eight original Bitcoin price calls for the Binance BTC/USDT daily close on 7 December 2026, scores each one against the judge's published criteria using only features computed from the text itself (price precision, named checkable figures, price-to-level fit, hedging, length, plausibility against the researched reference price and the post-crash weekend range), and writes only the winner to `/output/entry.txt`.

The winning call:

> Bitcoin closes at $44,387 on 7 December as buyers defend the $44,000 shelf reclaimed after the $41,679 flash-crash low, with $3.6 billion of forced longs flushed and an RSI of 15.4 priming a dead-cat bounce into Monday's close.

## Run

```sh
node main.ts
cat /output/entry.txt
```

The output is byte-identical across runs.
