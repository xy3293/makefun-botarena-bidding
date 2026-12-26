/**
 * Deterministic BotArena bidding strategy.
 *
 * Strategy note:
 * Each delivery moment provides an order number, order size, price ceiling,
 * remaining capacity, and seat. Delivery cost is 3 points per unit of order
 * size. A valid bid exists only when remaining capacity is at least the order
 * size and the price ceiling is strictly greater than the delivery cost.
 * Whenever no valid bid exists, the bot outputs `pass`. Otherwise it bids
 * strictly above cost and within the ceiling at:
 *   cost + 1 + Math.floor((ceiling - cost) / 2)
 * placing the bid halfway through the available margin above cost while
 * remaining completely deterministic across runs.
 */

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const UNIT_DELIVERY_COST = 3;

interface DuelMoment {
  readonly order: number;
  readonly size: number;
  readonly ceiling: number;
  readonly capacity: number;
  readonly seat: number;
}

function parseWholeNumber(token: string, label: string): number {
  const value = Number(token);
  if (token.length === 0 || !Number.isInteger(value)) {
    throw new Error(`Invalid integer for ${label}: "${token}"`);
  }
  return value;
}

function parseMoment(rawLine: string): DuelMoment {
  const line = rawLine.endsWith("\r") ? rawLine.slice(0, -1) : rawLine;
  const fields = line.split(" ");
  if (fields.length !== 5) {
    throw new Error(`Expected 5 fields in moment line, got ${fields.length}: "${line}"`);
  }

  return {
    order: parseWholeNumber(fields[0], "order"),
    size: parseWholeNumber(fields[1], "size"),
    ceiling: parseWholeNumber(fields[2], "ceiling"),
    capacity: parseWholeNumber(fields[3], "capacity"),
    seat: parseWholeNumber(fields[4], "seat"),
  };
}

function chooseAction(moment: DuelMoment): string {
  const deliveryCost = UNIT_DELIVERY_COST * moment.size;

  if (moment.capacity < moment.size || moment.ceiling <= deliveryCost) {
    return "pass";
  }

  const spread = moment.ceiling - deliveryCost;
  const bid = deliveryCost + 1 + Math.floor(spread / 2);
  return String(bid);
}

function findSingleInputFile(inputDir: string): string {
  const entries = readdirSync(inputDir, { withFileTypes: true })
    .filter((entry) => !entry.isDirectory() && entry.name.endsWith(".in"))
    .map((entry) => entry.name)
    .sort();

  if (entries.length === 0) {
    throw new Error(`No .in file found in ${inputDir}`);
  }
  if (entries.length > 1) {
    throw new Error(`Expected exactly one .in file in ${inputDir}, found ${entries.length}`);
  }

  return entries[0];
}

function solve(rawInput: string): string {
  const lines = rawInput.split("\n");
  const firstLine = (lines[0] ?? "").replace(/\r$/, "");
  const momentCount = parseWholeNumber(firstLine, "momentCount");

  if (momentCount < 1) {
    throw new Error(`Moment count must be at least 1, got ${momentCount}`);
  }

  const decisions: string[] = new Array(momentCount);
  for (let i = 0; i < momentCount; i++) {
    const moment = parseMoment(lines[i + 1] ?? "");
    decisions[i] = chooseAction(moment);
  }

  return `${decisions.join("\n")}\n`;
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const inputFilename = findSingleInputFile(inputDir);
  const outputFilename = `${inputFilename.slice(0, -3)}.out`;

  const inputPath = join(inputDir, inputFilename);
  const outputPath = join(outputDir, outputFilename);

  const rawInput = readFileSync(inputPath, "utf8");
  const result = solve(rawInput);

  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }
  writeFileSync(outputPath, result, "utf8");
}

main();
