// High-level API used by both the UI and the tests: input text + config -> DocumentModel / PDF.
import type { DocumentModel, WorksheetConfig } from './types';
import { FontRegistry } from './fonts';
import { LANGUAGES, UI_FONT } from '../languages';
import { buildUnits } from './content';
import { layoutWorksheet } from './layout';

export function fontFileFor(cfg: WorksheetConfig): string {
  const a = LANGUAGES[cfg.language];
  return (a.fonts.find((f) => f.id === cfg.fontId) ?? a.fonts[0]).file;
}

export async function ensureFonts(reg: FontRegistry, cfg: WorksheetConfig) {
  await Promise.all([reg.load(fontFileFor(cfg)), reg.load(UI_FONT)]);
}

export function generate(reg: FontRegistry, input: string, cfg: WorksheetConfig): DocumentModel & { unitCount: number } {
  const a = LANGUAGES[cfg.language];
  const units = buildUnits(input, cfg.mode, a, cfg);
  const model = layoutWorksheet(units, cfg, a, { registry: reg, scriptFont: fontFileFor(cfg), uiFont: UI_FONT });
  return { ...model, unitCount: units.length };
}
