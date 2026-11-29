// firestore.rules → reports/{id} (mistakes readers report) and groups/{code} + members/{uid}
// (reading groups). What app/js/cloud.js writes: sendReport, setReportStatus, createGroup, setGroupMember.
import { describe, it, beforeEach } from 'node:test';
import { setup, assertSucceeds, assertFails, ts, Timestamp } from './helpers.mjs';

const t = setup();

describe('reports (a mistake in the text)', () => {
  beforeEach(() => t.seedUsers());
  const report = (uid, email, over = {}) => ({
    book: 'GEN', chapter: 3, verses: '15', text: 'വാക്യം', note: 'ഒരു അക്ഷരത്തെറ്റ്',
    uid, by: email, name: 'reader', at: ts(), status: 'open', ...over,
  });
  const col = (db) => db.collection('reports');
  const seedReport = () => t.seed((db) => col(db).doc('r1').set({ ...report('reader1', 'reader@example.com'), at: Timestamp.now() }));

  it('any active user sends one; visitors, blocked users and forged senders are refused', async () => {
    await assertSucceeds(col(t.as.reader()).add(report('reader1', 'reader@example.com')));
    await assertFails(col(t.anon()).add(report(null, '')));
    await assertFails(col(t.as.blocked()).add(report('blocked1', 'blocked@example.com')));
    await assertFails(col(t.as.reader()).add(report('reader2', 'reader2@example.com')));
    await assertFails(col(t.as.reader()).add(report('reader1', 'reader@example.com', { status: 'done' })));
    await assertFails(col(t.as.reader()).add(report('reader1', 'reader@example.com', { note: '' })));
    await assertFails(col(t.as.reader()).add(report('reader1', 'reader@example.com', { note: 'x'.repeat(1001) })));
    await assertFails(col(t.as.reader()).add(report('reader1', 'reader@example.com', { at: Timestamp.now() })));
    await assertFails(col(t.as.reader()).add(report('reader1', 'reader@example.com', { extra: 1 })));
  });
  it('only editors and admins read, mark done and delete them', async () => {
    await seedReport();
    await assertFails(col(t.as.reader()).doc('r1').get());
    await assertSucceeds(col(t.as.editor()).doc('r1').get());
    await assertSucceeds(col(t.as.admin()).get());
    const done = { status: 'done', resolvedAt: ts() };
    await assertFails(col(t.as.reader()).doc('r1').update({ ...done, resolvedBy: 'reader@example.com' }));
    await assertFails(col(t.as.editor()).doc('r1').update({ ...done, resolvedBy: 'someone@example.com' }));
    await assertFails(col(t.as.editor()).doc('r1').update({ ...done, resolvedBy: 'editor@example.com', note: 'changed' }));
    await assertSucceeds(col(t.as.editor()).doc('r1').update({ ...done, resolvedBy: 'editor@example.com' }));
    await assertFails(col(t.as.reader()).doc('r1').delete());
    await assertSucceeds(col(t.as.editor()).doc('r1').delete());
  });
});

describe('reading groups', () => {
  beforeEach(() => t.seedUsers());
  const group = (owner, over = {}) => ({ name: 'കുടുംബ വായന', plan: 'year', start: '2026-12-01', owner, ownerName: 'reader', createdAt: ts(), ...over });
  const col = (db) => db.collection('groups');
  const seedGroup = () => t.seed((db) => col(db).doc('K7PQ2M').set({ ...group('reader1'), createdAt: Timestamp.now() }));
  const member = (over = {}) => ({ name: 'reader', done: [1, 2, 3], at: ts(), ...over });

  it('an active user creates a group with a 6-letter code', async () => {
    await assertSucceeds(col(t.as.reader()).doc('K7PQ2M').set(group('reader1')));
    await assertFails(col(t.as.reader2()).doc('K7PQ2N').set(group('reader1')));
    await assertFails(col(t.as.reader()).doc('k7pq2m').set(group('reader1')));
    await assertFails(col(t.as.reader()).doc('K7PQ2MX').set(group('reader1')));
    await assertFails(col(t.as.reader()).doc('K7PQ2P').set(group('reader1', { plan: 'Year!' })));
    await assertFails(col(t.as.reader()).doc('K7PQ2Q').set(group('reader1', { start: 'tomorrow' })));
    await assertFails(col(t.as.blocked()).doc('K7PQ2R').set(group('blocked1')));
    await assertFails(col(t.anon()).doc('K7PQ2S').set(group(null)));
  });
  it('opened by code, never listed; only the owner deletes it; nobody changes it', async () => {
    await seedGroup();
    await assertSucceeds(col(t.as.reader2()).doc('K7PQ2M').get());
    await assertFails(col(t.as.reader2()).get());
    await assertFails(col(t.anon()).doc('K7PQ2M').get());
    await assertFails(col(t.as.reader()).doc('K7PQ2M').update({ name: 'x' }));
    await assertFails(col(t.as.reader2()).doc('K7PQ2M').delete());
    await assertSucceeds(col(t.as.reader()).doc('K7PQ2M').delete());
  });
  it('members write only their own progress, and only in a group that exists', async () => {
    await seedGroup();
    const m = (db, uid) => col(db).doc('K7PQ2M').collection('members').doc(uid);
    await assertSucceeds(m(t.as.reader2(), 'reader2').set(member()));
    await assertSucceeds(m(t.as.reader2(), 'reader2').set(member({ done: [1, 2, 3, 4] })));
    await assertFails(m(t.as.reader2(), 'reader1').set(member()));
    await assertFails(m(t.as.reader2(), 'reader2').set(member({ done: 'all' })));
    await assertFails(m(t.as.reader2(), 'reader2').set(member({ extra: true })));
    await assertFails(col(t.as.reader2()).doc('NOPE22').collection('members').doc('reader2').set(member()));
    await assertSucceeds(col(t.as.reader()).doc('K7PQ2M').collection('members').get());
    await assertFails(col(t.anon()).doc('K7PQ2M').collection('members').get());
  });
  it('a member leaves; the owner removes anyone', async () => {
    await seedGroup();
    await t.seed((db) => Promise.all(['reader1', 'reader2', 'editor1'].map((u) => col(db).doc('K7PQ2M').collection('members').doc(u).set({ name: u, done: [], at: Timestamp.now() }))));
    const m = (db, uid) => col(db).doc('K7PQ2M').collection('members').doc(uid);
    await assertFails(m(t.as.reader2(), 'editor1').delete());
    await assertSucceeds(m(t.as.reader2(), 'reader2').delete());
    await assertSucceeds(m(t.as.reader(), 'editor1').delete());
  });
});
