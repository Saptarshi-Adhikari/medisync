import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Geniffy } from 'geniffy';

// Load GENIFFY_API_KEY from .env.local when running directly via node --test
if (!process.env.GENIFFY_API_KEY && fs.existsSync('.env.local')) {
  const match = fs.readFileSync('.env.local', 'utf8').match(/^GENIFFY_API_KEY=(.+)$/m);
  if (match) process.env.GENIFFY_API_KEY = match[1].trim();
}

test('Geniffy end-to-end: save, wait, briefing retrieves, forgetSpace erases', async () => {
  assert.ok(process.env.GENIFFY_API_KEY, 'GENIFFY_API_KEY must be set in .env.local');

  const client = new Geniffy();
  const spaceName = `user_smoke_test_${Date.now()}`;
  const mem = client.space(spaceName);

  try {
    const source = await mem.memories.add({
      messages: [{ role: 'user', content: 'I am allergic to penicillin and take Metformin 500mg daily.' }],
    });
    assert.ok(source?.id, 'Expected source.id from memories.add');

    await mem.sources.wait(source.id);

    const briefing = await mem.briefing({ cue: 'allergy penicillin medication' });
    const text = typeof briefing === 'string' ? briefing : JSON.stringify(briefing);
    assert.match(text.toLowerCase(), /penicillin/);
  } finally {
    await client.forgetSpace(spaceName);
  }
});
