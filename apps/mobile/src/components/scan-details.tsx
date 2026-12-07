// Proof of concept: what the on-device label reader saw, under the "Filled in
// from your photos" card, so a test can judge how well it reads real bags.
import { Button, Text, space } from '@dialed/native-ui';
import { useState } from 'react';
import { View } from 'react-native';

import type { BagLabelResult } from '../../modules/bag-reader';

const why: Record<string, string> = {
  deviceNotEligible: 'This iPhone can’t run Apple Intelligence, so only the text was read.',
  appleIntelligenceNotEnabled: 'Apple Intelligence is off. Turn it on in Settings to fill the fields.',
  modelNotReady: 'Apple’s model is still downloading. Try again in a few minutes.',
  needsIOS26: 'Filling the fields needs iOS 26 or later.',
};

const seconds = (ms: number | undefined) => (ms === undefined ? '' : `${(ms / 1000).toFixed(1)} s`);

const labels: [keyof NonNullable<BagLabelResult['fields']>, string][] = [
  ['roaster', 'Roaster'],
  ['name', 'Coffee'],
  ['origin', 'Origin'],
  ['producer', 'Producer'],
  ['varieties', 'Variety'],
  ['process', 'Process'],
  ['altitude', 'Altitude'],
  ['roastDatePrinted', 'Roast date as printed'],
  ['roastDate', 'Roast date'],
  ['weightGrams', 'Weight (g)'],
  ['tastingNotes', 'Notes'],
];

export function ScanDetails({ result }: { result: BagLabelResult }) {
  const [showText, setShowText] = useState(false);
  const f = result.fields;
  const status = f
    ? `On-device model: ${seconds(result.modelMs)} · text: ${seconds(result.ocrMs)}`
    : result.modelError
      ? `The model failed: ${result.modelError}`
      : (why[result.modelStatus] ?? `The model isn’t available (${result.modelStatus}).`);

  return (
    <View style={{ gap: space[2] }}>
      <Text variant="meta">{status}</Text>
      {f ? (
        <View style={{ gap: space[1] }}>
          {labels.map(([k, label]) => {
            const v = f[k];
            if (v === undefined) return null;
            return (
              <Text key={k} variant="meta">
                <Text variant="meta" color="strong">
                  {label}:{' '}
                </Text>
                {Array.isArray(v) ? v.join(', ') : String(v)}
              </Text>
            );
          })}
        </View>
      ) : null}
      <Button variant="plain" size="sm" onPress={() => setShowText((x) => !x)} style={{ alignSelf: 'flex-start' }}>
        {showText ? 'Hide the text it read' : 'Show the text it read'}
      </Button>
      {showText ? (
        <Text variant="meta" selectable>
          {result.text.trim() || 'No text found in the photos.'}
        </Text>
      ) : null}
    </View>
  );
}
