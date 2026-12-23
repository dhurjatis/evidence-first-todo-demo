const test = require('node:test');
const assert = require('node:assert');
const T = require('./todo.js');

const deepFreeze = (l) => { l.forEach(Object.freeze); return Object.freeze(l); };

test('FR-001 add trims and rejects bad text', () => {
  const l = T.add([], '  buy milk  ');
  assert.strictEqual(l.length, 1);
  assert.strictEqual(l[0].text, 'buy milk');
  assert.strictEqual(l[0].done, false);
  assert.throws(() => T.add([], ''));
  assert.throws(() => T.add([], '   \t '));
  assert.throws(() => T.add([], 'x'.repeat(201)));
  assert.strictEqual(T.add([], 'x'.repeat(200)).length, 1);
});

test('FR-002 ids are unique, even after removals', () => {
  let l = T.add([], 'a'); l = T.add(l, 'b'); l = T.add(l, 'c');
  l = T.remove(l, l[2].id); l = T.add(l, 'd'); l = T.add(l, 'e');
  assert.strictEqual(new Set(l.map((t) => t.id)).size, l.length);
});

test('FR-003 toggle and remove touch only their target', () => {
  let l = T.add(T.add([], 'a'), 'b');
  const [a, b] = l;
  const t = T.toggle(l, a.id);
  assert.strictEqual(t[0].done, true);
  assert.strictEqual(t[1].done, false);
  assert.strictEqual(T.toggle(t, a.id)[0].done, false);
  assert.deepStrictEqual(T.remove(l, a.id).map((x) => x.id), [b.id]);
  assert.deepStrictEqual(T.toggle(l, 'nope'), l);
  assert.deepStrictEqual(T.remove(l, 'nope'), l);
});

test('FR-004 edit follows the add rules', () => {
  const l = T.add(T.add([], 'a'), 'b');
  const e = T.edit(l, l[0].id, '  new  ');
  assert.strictEqual(e[0].text, 'new');
  assert.strictEqual(e[1].text, 'b');
  assert.throws(() => T.edit(l, l[0].id, ''));
  assert.throws(() => T.edit(l, l[0].id, 'x'.repeat(201)));
  assert.deepStrictEqual(T.edit(l, 'nope', 'zzz'), l);
});

test('FR-005 filters', () => {
  let l = T.add(T.add(T.add([], 'a'), 'b'), 'c');
  l = T.toggle(l, l[1].id);
  assert.strictEqual(T.filter(l, 'all').length, 3);
  assert.deepStrictEqual(T.filter(l, 'active').map((x) => x.text), ['a', 'c']);
  assert.deepStrictEqual(T.filter(l, 'completed').map((x) => x.text), ['b']);
  assert.throws(() => T.filter(l, 'bogus'));
});

test('FR-006 clear-completed and remaining', () => {
  let l = T.add(T.add(T.add([], 'a'), 'b'), 'c');
  l = T.toggle(T.toggle(l, l[0].id), l[2].id);
  assert.strictEqual(T.remaining(l), 1);
  assert.deepStrictEqual(T.clearCompleted(l).map((x) => x.text), ['b']);
  assert.strictEqual(T.remaining([]), 0);
});

test('FR-007 no function mutates its input', () => {
  const l = deepFreeze(T.add(T.add([], 'a'), 'b'));
  const id = l[0].id;
  assert.doesNotThrow(() => {
    T.add(l, 'c'); T.toggle(l, id); T.remove(l, id); T.edit(l, id, 'z');
    T.filter(l, 'all'); T.clearCompleted(l); T.remaining(l); T.serialize(l);
  });
});

test('FR-008 save and load', () => {
  let l = T.add(T.add([], 'a'), 'b');
  l = T.toggle(l, l[0].id);
  assert.deepStrictEqual(T.parse(T.serialize(l)), l);
  assert.deepStrictEqual(T.parse('{not json'), []);
  assert.deepStrictEqual(T.parse(null), []);
  assert.deepStrictEqual(T.parse('{"a":1}'), []);
  const mixed = JSON.stringify([{ id: '1', text: 'ok', done: false }, { id: 2, text: 'bad id' }, { id: '3', text: '', done: false }, { id: '4', text: 'x'.repeat(201), done: false }, null]);
  assert.deepStrictEqual(T.parse(mixed), [{ id: '1', text: 'ok', done: false }]);
});

test('FR-002 ids stay unique after loading saved data', () => {
  let l = T.parse(JSON.stringify([{ id: 't9', text: 'old', done: false }]));
  l = T.add(l, 'new');
  assert.notStrictEqual(l[0].id, l[1].id);
});

// Added after the first mutation run found two real gaps (evidence/07-mutation-first-run.txt).
test('FR-002 ids stay unique when an earlier task is removed', () => {
  let l = T.add(T.add(T.add([], 'a'), 'b'), 'c');
  l = T.remove(l, l[0].id);
  l = T.add(l, 'd');
  assert.strictEqual(new Set(l.map((t) => t.id)).size, l.length);
});

test('FR-007 inputs are unchanged after every call (snapshot, works without freezing)', () => {
  const l = T.toggle(T.add(T.add([], 'a'), 'b'), 't1');
  const before = JSON.stringify(l);
  const id = l[0].id;
  T.add(l, 'c'); T.toggle(l, id); T.remove(l, id); T.edit(l, id, 'z');
  T.filter(l, 'active'); T.clearCompleted(l); T.remaining(l); T.serialize(l);
  assert.strictEqual(JSON.stringify(l), before);
});
