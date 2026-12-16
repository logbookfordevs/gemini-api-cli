export const PRICING_SOURCE = 'https://ai.google.dev/gemini-api/docs/pricing';
export const PRICING_AS_OF = '2026-12-16';

// Periods are ordered; `until` is the last day a period applies (inclusive, UTC).
const MODELS = [
  {
    command: 'tts', model: 'gemini-3.8-flash-tts', unit: 'tokens', audioTokensPerSecond: 25,
    periods: [
      { until: '2026-12-31', inputPerMillionTokens: 0.5, outputPerMillionAudioTokens: 9 },
      { from: '2027-01-01', inputPerMillionTokens: 1, outputPerMillionAudioTokens: 18 },
    ],
  },
  { command: 'music', model: 'lyria-4', unit: 'song', note: 'billed per request, including each editing turn', periods: [{ perSong: 0.1 }] },
  { command: 'music', model: 'lyria-3.5', unit: 'song', periods: [{ perSong: 0.08 }] },
  { command: 'music', model: 'lyria-3-clip-preview', unit: 'song', note: '30-second clip', periods: [{ perSong: 0.04 }] },
];

const day = (date) => date.toISOString().slice(0, 10);
const covers = (period, today) => (!period.from || period.from <= today) && (!period.until || today <= period.until);

export function pricing(now = new Date()) {
  const today = day(now);
  const models = MODELS.map(({ periods, ...model }) => {
    const { from, until, ...current } = periods.find((period) => covers(period, today)) ?? {};
    const scheduled = periods.filter((period) => period.from && period.from > today);
    return { ...model, current, ...(until ? { currentUntil: until } : {}), ...(scheduled.length ? { scheduled } : {}) };
  });
  return {
    schemaVersion: 1, ok: true, estimate: true, currency: 'USD', tier: 'paid standard', date: today, asOf: PRICING_AS_OF, source: PRICING_SOURCE,
    note: 'Static list prices bundled with this CLI, not your bill. Free tier, batch and regional rates are excluded. Check the source before budgeting.',
    models,
  };
}
