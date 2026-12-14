import type { LanguageId } from '../engine/types';

export type ScriptKind = 'dialogue' | 'story';
export type ComposeEngine = 'offline' | 'claude';
export type ComposeLevel = 'beginner' | 'intermediate' | 'advanced';

/** One item of the learner's corpus: a word or phrase, or a whole sentence. */
export interface CorpusItem {
  text: string;
  reading?: string;
  meaning?: string;
  /** True for full sentences, false for words and short phrases. */
  sentence: boolean;
  /** Position in the corpus, so arranged scripts can keep the learner's own order. */
  index: number;
}

export interface ScriptLine {
  text: string;
  reading?: string;
  meaning?: string;
  /** Dialogues only. */
  speaker?: string;
  /** Corpus words that appear verbatim in this line: the words a recall test blanks out. */
  targets: string[];
}

export interface GeneratedScript {
  kind: ScriptKind;
  language: LanguageId;
  title: string;
  lines: ScriptLine[];
  engine: ComposeEngine;
  /** Model id when Claude wrote the script. */
  model?: string;
  /** Corpus words the script uses, and the ones it leaves out. */
  used: string[];
  unused: string[];
  warnings: string[];
}

export interface ComposeOptions {
  kind: ScriptKind;
  /** Number of lines (dialogue turns or story sentences) to aim for. */
  length: number;
  /** Speaker names for dialogues; two by default. */
  speakers: string[];
  topic?: string;
  level?: ComposeLevel;
  /** Seed for the offline arranger, so "Arrange again" gives a different but repeatable pick. */
  seed?: number;
}

export const DEFAULT_COMPOSE: ComposeOptions = { kind: 'dialogue', length: 8, speakers: ['A', 'B'], level: 'beginner' };
