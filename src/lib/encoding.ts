import LZString from "lz-string";
import type { Formation } from "./types.js";

const SHARE_URL_PREFIX = "/s/";

export function encodeFormation(formation: Formation): string {
  const json = JSON.stringify(formation);
  return LZString.compressToEncodedURIComponent(json);
}

export function decodeFormation(encoded: string): Formation | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const parsed = JSON.parse(json) as Formation;
    if (!parsed.v || !parsed.slots || !Array.isArray(parsed.slots)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function extractEncodedFromUrl(input: string): string {
  try {
    const url = new URL(input);
    const path = url.pathname;
    if (path.startsWith(SHARE_URL_PREFIX)) {
      return path.slice(SHARE_URL_PREFIX.length);
    }
  } catch {
    // Not a URL, treat as raw encoded string
  }
  return input;
}

export function buildShareUrl(
  formation: Formation,
  baseUrl = "https://claude-loadout.pages.dev"
): string {
  const encoded = encodeFormation(formation);
  return `${baseUrl}/s/${encoded}`;
}
