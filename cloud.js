/* =====================================================
   CLOUD: email or Google sign-in + saving your progress online (Firebase)
   Everything is stored in one document per person: users/<your id>.
   script.js talks to this through window.LUCloud.
   ===================================================== */
const cfg = window.FIREBASE_CONFIG;
if (cfg && cfg.apiKey && !(window.claude && window.claude.use)) {
  const V = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const [{ initializeApp }, A, F] = await Promise.all([
    import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')
  ]);
  const app = initializeApp(cfg), auth = A.getAuth(app), db = F.getFirestore(app);
  let unsub = null;

  window.LUCloud = {
    async signIn() {
      const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
      try { await A.signInWithPopup(auth, p); }
      catch (e) { if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') await A.signInWithRedirect(auth, p); else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') throw e; }
    },
    // email + password
    async signInEmail(email, pw) { await A.signInWithEmailAndPassword(auth, email, pw); },
    async createEmail(email, pw, name) {
      const c = await A.createUserWithEmailAndPassword(auth, email, pw);
      if (name) { try { await A.updateProfile(c.user, { displayName: name }); } catch (e) {} }
    },
    resetPw: email => A.sendPasswordResetEmail(auth, email),
    signOut: () => A.signOut(auth),
    // save the whole app state as one JSON text
    save: (uid, state) => F.setDoc(F.doc(db, 'users', uid), { data: JSON.stringify(state), updated: F.serverTimestamp() }),
    // live updates, so a change on your phone shows up on your computer
    watch(uid, cb, err) {
      if (unsub) unsub();
      unsub = F.onSnapshot(F.doc(db, 'users', uid), s => {
        if (s.metadata.hasPendingWrites) return;
        cb(s.exists() ? JSON.parse(s.data().data) : null);
      }, err);
    },
    stop() { if (unsub) unsub(); unsub = null; }
  };
  A.getRedirectResult(auth).catch(() => {});
  A.onAuthStateChanged(auth, u => window.dispatchEvent(new CustomEvent('lu-user', {
    detail: u ? { uid: u.uid, name: u.displayName || '', email: u.email || '', photo: u.photoURL || '' } : null
  })));
}
window.dispatchEvent(new Event('lu-cloud-ready'));
