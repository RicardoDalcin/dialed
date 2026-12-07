// The on-device label reader (see ios/BagReaderModule.swift). Only in a dev or
// store build on iOS: in Expo Go, on Android and on the web it's undefined.
import { requireOptionalNativeModule } from 'expo';

/** What the model picked out of the label's text. Every field is optional. */
export type BagLabelFields = {
  roaster?: string;
  name?: string;
  origin?: string;
  producer?: string;
  varieties?: string[];
  process?: string;
  altitude?: string;
  /** YYYY-MM-DD. */
  roastDate?: string;
  roastDatePrinted?: string;
  weightGrams?: number;
  tastingNotes?: string[];
};

export type BagLabelResult = {
  /** Everything Vision read, photo by photo. */
  text: string;
  ocrMs: number;
  /** "available", or why the model can't run (deviceNotEligible, appleIntelligenceNotEnabled, modelNotReady, needsIOS26…). */
  modelStatus: string;
  /** Missing when the model couldn't run or failed. */
  fields?: BagLabelFields;
  modelError?: string;
  modelMs?: number;
};

type BagReaderNative = {
  modelStatus(): string;
  readLabels(uris: string[]): Promise<BagLabelResult>;
};

export const BagReader = requireOptionalNativeModule<BagReaderNative>('BagReader') ?? undefined;
