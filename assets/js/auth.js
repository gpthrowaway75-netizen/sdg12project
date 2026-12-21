// Sign-in with email and password (Firebase Authentication).
// New accounts verify their email before they can sign in, and each account
// keeps its role (provider or receiver) in Firestore.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendEmailVerification, sendPasswordResetEmail, signOut
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { firebaseConfig } from './firebase-config.js';

const configured = !firebaseConfig.apiKey.startsWith('YOUR_');
const SETUP_MSG = 'Firebase is not set up yet. Add your project settings in assets/js/firebase-config.js.';
const app = configured ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;

const $ = s => document.querySelector(s);
const ROLE_NAME = { provider: 'giver or seller', receiver: 'receiver' };
let role = null;        // chosen on the first screen: 'provider' or 'receiver'
let mode = 'signin';    // 'signin' or 'signup'
let pending = null;     // kept in memory only, so "send verification again" works
let wasSignedIn = false;

const FRIENDLY = {
  'auth/invalid-email': 'That email address does not look right.',
  'auth/email-already-in-use': 'An account with this email already exists. Sign in instead.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/invalid-credential': 'Email or password is incorrect.',
  'auth/wrong-password': 'Email or password is incorrect.',
  'auth/user-not-found': 'Email or password is incorrect.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
  'auth/network-request-failed': 'Network problem. Check your connection and try again.'
};
const friendly = e => FRIENDLY[e.code] || 'Something went wrong. Please try again.';

function clearMsgs() { $('#auth-err').hidden = true; $('#auth-info').hidden = true; $('#auth-resend').hidden = true; }
function showErr(msg, withResend = false) {
  $('#auth-info').hidden = true;
  $('#auth-err').textContent = msg; $('#auth-err').hidden = false;
  $('#auth-resend').hidden = !withResend;
}
function showInfo(msg) {
  $('#auth-err').hidden = true; $('#auth-resend').hidden = true;
  $('#auth-info').textContent = msg; $('#auth-info').hidden = false;
}
function showView(v) { // 'pick' or 'auth'
  $('#login-pick').hidden = v !== 'pick';
  $('#auth-form').hidden = v !== 'auth';
  clearMsgs();
}
function setBusy(b) {
  const btn = $('#auth-submit');
  btn.disabled = b;
  btn.textContent = b ? 'Please wait\u2026' : (mode === 'signup' ? 'Create account' : 'Sign in');
}
function setMode(m) {
  mode = m; clearMsgs();
  const up = m === 'signup';
  $('#auth-name-wrap').hidden = !up;
  $('#auth-name').required = up;
  $('#auth-pw').autocomplete = up ? 'new-password' : 'current-password';
  $('#auth-submit').textContent = up ? 'Create account' : 'Sign in';
  $('#auth-toggle').textContent = up ? 'Already have an account? Sign in' : 'New here? Create an account';
  $('#auth-forgot').hidden = up;
  $('#auth-heading').textContent = (up ? 'Create your account' : 'Sign in') + (role ? ' as a ' + ROLE_NAME[role] : '');
}
function emailAndPassword() {
  return { email: $('#auth-email').value.trim(), pw: $('#auth-pw').value };
}

async function signUp() {
  if (!role) return showErr('Go back and choose "I need items" or "I give or sell items".');
  const name = $('#auth-name').value.trim();
  const { email, pw } = emailAndPassword();
  if (!name) return showErr('Enter your full name.');
  if (!email) return showErr('Enter your email address.');
  if (pw.length < 6) return showErr('Password must be at least 6 characters.');
  setBusy(true);
  try {
    const cred = await createUserWithEmailAndPassword(auth, email, pw);
    await setDoc(doc(db, 'users', cred.user.uid), { role, name, email, createdAt: serverTimestamp() });
    await sendEmailVerification(cred.user);
    await signOut(auth);
    setMode('signin');
    $('#auth-email').value = email; $('#auth-pw').value = '';
    showInfo('We sent a verification link to ' + email + '. Open it, then sign in here.');
  } catch (e) { showErr(friendly(e)); }
  finally { setBusy(false); }
}

async function signIn() {
  const { email, pw } = emailAndPassword();
  if (!email || !pw) return showErr('Enter your email and password.');
  setBusy(true);
  try {
    const cred = await signInWithEmailAndPassword(auth, email, pw);
    if (!cred.user.emailVerified) {
      pending = { email, pw };
      await signOut(auth);
      showErr('Please verify your email first. Open the link we sent you, or send it again.', true);
    }
    // Verified users are handled by onAuthStateChanged below.
  } catch (e) { showErr(friendly(e)); }
  finally { setBusy(false); }
}

async function resendVerification() {
  if (!pending) return;
  setBusy(true);
  try {
    const cred = await signInWithEmailAndPassword(auth, pending.email, pending.pw);
    await sendEmailVerification(cred.user);
    await signOut(auth);
    showInfo('Verification email sent again. Check your inbox and spam folder.');
  } catch (e) { showErr(friendly(e)); }
  finally { setBusy(false); }
}

async function forgotPassword() {
  const email = $('#auth-email').value.trim();
  if (!email) return showErr('Type your email above, then press "Forgot password?" again.');
  try {
    await sendPasswordResetEmail(auth, email);
    showInfo('If an account exists for ' + email + ', a reset link is on its way.');
  } catch (e) { showErr(friendly(e)); }
}

if (configured) {
  onAuthStateChanged(auth, async user => {
    if (!user) {
      if (wasSignedIn) { wasSignedIn = false; role = null; showView('pick'); window.mbSignedOut && window.mbSignedOut(); }
      return;
    }
    if (!user.emailVerified) return; // sign-in or sign-up step handles this case
    try {
      const snap = await getDoc(doc(db, 'users', user.uid));
      if (!snap.exists()) {
        await signOut(auth);
        return showErr('Your profile is missing. Please create the account again or contact support.');
      }
      const d = snap.data();
      if (role && d.role !== role) {
        await signOut(auth);
        return showErr('This account is registered as a ' + ROLE_NAME[d.role] + '. Go back and choose that option.');
      }
      wasSignedIn = true;
      $('#auth-pw').value = '';
      showView('pick');
      window.mbSignedIn({ uid: user.uid, email: user.email, name: d.name, role: d.role });
    } catch (e) { showErr('Could not load your profile. Please try again.'); }
  });
}

window.mbSignOut = () => { if (auth) signOut(auth); };

$('#login-pick').addEventListener('click', e => {
  const b = e.target.closest('[data-login]');
  if (!b) return;
  role = b.dataset.login;
  setMode('signin');
  showView('auth');
  if (!configured) showErr(SETUP_MSG);
  else $('#auth-email').focus();
});
$('#auth-back').addEventListener('click', () => { role = null; showView('pick'); });
$('#auth-toggle').addEventListener('click', () => setMode(mode === 'signin' ? 'signup' : 'signin'));
$('#auth-forgot').addEventListener('click', () => configured ? forgotPassword() : showErr(SETUP_MSG));
$('#auth-resend').addEventListener('click', () => configured ? resendVerification() : showErr(SETUP_MSG));
$('#auth-form').addEventListener('submit', e => {
  e.preventDefault();
  if (!configured) return showErr(SETUP_MSG);
  mode === 'signup' ? signUp() : signIn();
});
