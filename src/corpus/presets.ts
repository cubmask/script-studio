// Worksheet presets as a portable JSON file, so settings can move between browsers and devices.
import { DEFAULT_CONFIG, type WorksheetConfig } from '../engine/types';
import { LANGUAGES } from '../languages';

export const PRESET_FILE_KIND = 'script-studio-presets';

export function presetsToJson(presets: Record<string, WorksheetConfig>): string {
  return JSON.stringify({ kind: PRESET_FILE_KIND, version: 1, presets }, null, 2);
}

/**
 * Reads a presets file. Only known settings with the same type as the default are kept, so a damaged
 * or foreign file cannot inject unexpected values. Throws with a readable message when the file is not a presets file.
 */
export function presetsFromJson(text: string): Record<string, WorksheetConfig> {
  let data: unknown;
  try { data = JSON.parse(text.replace(/^﻿/, '')); } catch { throw new Error('This file is not valid JSON.'); }
  const obj = data as { kind?: string; presets?: Record<string, unknown> };
  if (!obj || obj.kind !== PRESET_FILE_KIND || typeof obj.presets !== 'object' || !obj.presets) throw new Error('This is not a Script Studio presets file.');
  const out: Record<string, WorksheetConfig> = {};
  for (const [name, raw] of Object.entries(obj.presets)) {
    if (!raw || typeof raw !== 'object') continue;
    const r = raw as Record<string, unknown>;
    if (typeof r.language !== 'string' || !(r.language in LANGUAGES)) continue;
    const cfg = { ...DEFAULT_CONFIG } as Record<string, unknown>;
    for (const [k, def] of Object.entries(DEFAULT_CONFIG)) {
      if (k in r && typeof r[k] === typeof def) cfg[k] = r[k];
    }
    out[name.slice(0, 80)] = cfg as unknown as WorksheetConfig;
  }
  if (!Object.keys(out).length) throw new Error('The file contains no usable presets.');
  return out;
}
