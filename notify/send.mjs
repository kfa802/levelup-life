/* Sends Level Up Life reminders to phones, even when the app is closed.
   Runs every few minutes on GitHub (see .github/workflows/notify.yml).
   The app itself works out what is due in the next 7 days and saves it as `queue`
   on your account; this script only sends the items whose time has come.
   Needs the GitHub secret FIREBASE_SERVICE_ACCOUNT (the Firebase service account JSON). */
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';

const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
if (!sa.project_id) { console.error('FIREBASE_SERVICE_ACCOUNT secret is missing.'); process.exit(1); }
initializeApp({ credential: cert(sa) });
const db = getFirestore(), fcm = getMessaging();

const now = Date.now();
const LATE = 40 * 60e3;           // GitHub can start a few minutes late: still send if at most 40 min late
const DEAD = ['messaging/registration-token-not-registered', 'messaging/invalid-registration-token', 'messaging/invalid-argument'];
let sentTotal = 0;

const users = await db.collection('users').get();
for (const doc of users.docs) {
  const u = doc.data(), tokens = Object.keys(u.tokens || {});
  if (!tokens.length || !Array.isArray(u.queue)) continue;
  const sent = u.sent || {};
  const due = u.queue.filter(q => q.at <= now && q.at > now - LATE && !sent[q.k]);
  if (!due.length) continue;
  const update = {}, dead = new Set();
  for (const q of due.slice(0, 10)) {
    const res = await fcm.sendEachForMulticast({
      tokens,
      data: { title: String(q.title).slice(0, 120), body: String(q.body || '').slice(0, 240), tag: q.k },
      webpush: { headers: { Urgency: 'high', TTL: '3600' } }
    });
    res.responses.forEach((r, i) => { if (!r.success && DEAD.includes(r.error?.code)) dead.add(tokens[i]); });
    update['sent.' + q.k] = now; sentTotal += res.successCount;
  }
  for (const k of Object.keys(sent)) if (sent[k] < now - 3 * 864e5) update['sent.' + k] = FieldValue.delete();   // forget old ones
  for (const t of dead) update['tokens.' + t] = FieldValue.delete();                                            // phones that turned notifications off
  await doc.ref.update(update);
}
console.log(`Checked ${users.size} accounts, sent ${sentTotal} notifications.`);
