import assert from 'node:assert/strict';
import fs from 'node:fs';
const data = JSON.parse(fs.readFileSync(new URL('../src/timeline.json', import.meta.url)));
assert.equal(data.fps, 60);
assert.equal(data.durationFrames, 1890);
assert.equal(data.sourceEnd - data.sourceStart, 31.5);
let previous = 0;
for (const s of data.scenes) {
  assert.equal(s.from, previous, `gap or overlap before ${s.id}`);
  assert.ok(s.duration > 0);
  assert.equal(s.glyphs.map(g => g.text).join(''), s.text, `lyric mismatch in ${s.id}`);
  for (const g of s.glyphs) {
    assert.ok(g.sourceEnd >= g.sourceStart, `negative character duration in ${s.id}`);
    assert.equal(g.from, Math.round((g.sourceStart-data.sourceStart)*data.fps));
    assert.ok(g.status !== 'verified', 'no listening verification exists');
  }
  previous = s.from + s.duration;
}
assert.equal(previous, data.durationFrames);
assert.equal(data.listeningReview, 'not_performed');
console.log(`${data.scenes.length} scenes, ${data.durationFrames} frames: timeline and lyric integrity passed; listening review pending.`);
