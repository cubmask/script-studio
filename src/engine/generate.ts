// High-level API used by both the UI and the tests: input text + config -> DocumentModel / PDF.
import type { DocumentModel, WorksheetConfig } from './types';
import { FontRegistry } from './fonts';
import { LANGUAGES, UI_FONT } from '../languages';
import { buildUnits } from './content';
import { layoutWorksheet } from './layout';
import type { StrokeRegistry } from './strokes';

export function fontFileFor(cfg: WorksheetConfig): string {
  const a = LANGUAGES[cfg.language];
  return (a.fonts.find((f) => f.id === cfg.fontId) ?? a.fonts[0]).file;
}

export async function ensureFonts(reg: FontRegistry, cfg: WorksheetConfig) {
  await Promise.all([reg.load(fontFileFor(cfg)), reg.load(UI_FONT)]);
}

/** Loads stroke data for the characters in `input` when the worksheet asks for stroke order. */
export async function ensureStrokes(strokes: StrokeRegistry | undefined, input: string, cfg: WorksheetConfig, reg?: FontRegistry) {
  if (!strokes || !cfg.strokeOrder || !LANGUAGES[cfg.language].capabilities.strokeOrder.supported) return;
  await Promise.all([strokes.ensure(input), ...(reg ? strokes.ghostFonts(input).map((f) => reg.load(f).catch(() => f)) : [])]);
}

export function generate(reg: FontRegistry, input: string, cfg: WorksheetConfig, strokes?: StrokeRegistry): DocumentModel & { unitCount: number } {
  const a = LANGUAGES[cfg.language];
  const units = buildUnits(input, cfg.mode, a, cfg);
  const useStrokes = cfg.strokeOrder && a.capabilities.strokeOrder.supported ? strokes : undefined;
  const model = layoutWorksheet(units, cfg, a, { registry: reg, scriptFont: fontFileFor(cfg), uiFont: UI_FONT, strokes: useStrokes });
  return { ...model, unitCount: units.length };
}
