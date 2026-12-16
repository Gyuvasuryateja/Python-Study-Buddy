import { DSA_MOD_1_3_GUIDES } from './dsaMod1_3.ts';
import { DSA_MOD_4_6_GUIDES } from './dsaMod4_6.ts';
import { DSA_MOD_7_8_GUIDES } from './dsaMod7_8.ts';
import { DSA_MOD_9_10_GUIDES } from './dsaMod9_10.ts';
import { DSA_MOD_11_12_GUIDES } from './dsaMod11_12.ts';
import { DSA_MOD_13_15_GUIDES } from './dsaMod13_15.ts';
import { DSA_MOD_16_17_GUIDES } from './dsaMod16_17.ts';
import { DSA_MOD_18_GUIDES } from './dsaMod18.ts';
import { DSA_MOD_19_GUIDES } from './dsaMod19.ts';
import type { TopicDeepDive } from './types.ts';

export type {
  TopicCodeExample,
  TopicDeepDive,
  TopicExampleQuestion,
} from './types.ts';

export const TOPIC_GUIDES: Record<string, TopicDeepDive> = {
  ...DSA_MOD_1_3_GUIDES,
  ...DSA_MOD_4_6_GUIDES,
  ...DSA_MOD_7_8_GUIDES,
  ...DSA_MOD_9_10_GUIDES,
  ...DSA_MOD_11_12_GUIDES,
  ...DSA_MOD_13_15_GUIDES,
  ...DSA_MOD_16_17_GUIDES,
  ...DSA_MOD_18_GUIDES,
  ...DSA_MOD_19_GUIDES,
};

export function getTopicGuide(
  topic: string,
  moduleTopic?: string
): TopicDeepDive | null {
  if (moduleTopic) {
    const scoped = TOPIC_GUIDES[`${moduleTopic}::${topic}`];
    if (scoped) {
      return scoped;
    }
  }
  if (TOPIC_GUIDES[topic]) {
    return TOPIC_GUIDES[topic];
  }
  const suffix = `::${topic}`;
  const matchedKey = Object.keys(TOPIC_GUIDES).find((key) =>
    key.endsWith(suffix)
  );
  return matchedKey ? TOPIC_GUIDES[matchedKey] : null;
}
