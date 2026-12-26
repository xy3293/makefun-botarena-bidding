# BotArena Deterministic Bidding Strategy

A deterministic bidding bot for the BotArena sealed-bid delivery duel, written in TypeScript for Node.js 22 using built-in modules only.

## Strategy

Each input moment specifies five whole numbers: `order size ceiling capacity seat`.

- **Delivery cost:** `cost = 3 * size` points.
- **Validity check:** A bid is legal only when the bot has enough capacity left (`size <= capacity`) and the price ceiling is strictly above delivery cost (`ceiling > cost`).
- **Decision rule:**
  - When no valid bid exists, output `pass`.
  - When a valid bid exists, output the integer bid:

    ```text
    bid = cost + 1 + floor((ceiling - cost) / 2)
    ```

This rule is strictly deterministic (no randomness, clocks, or external state), always yields an integer in `(cost, ceiling]`, bids exactly `ceiling` whenever `ceiling == cost + 1`, and passes whenever no legal bid is possible.

## Input / Output Contract

- Reads `MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR`, defaulting to `/input` and `/output` when unset.
- Locates the single `<id>.in` file inside the input directory, reads it in a single pass, and writes `<id>.out` into the output directory with `N` newline-terminated lines (`pass` or a plain base-10 integer bid).

## Running Locally

```bash
MAKEFUN_INPUT_DIR=/tmp/in MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```
