import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  increment,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const watchAuth = (callback) => onAuthStateChanged(auth, callback);

export const getParticipantRef = (uid) => doc(db, 'participants', uid);
export const getGlobalStatsRef = () => doc(db, 'stats', 'global');

export const ensureParticipantDoc = async (user) => {
  if (!user) return;
  const ref = getParticipantRef(user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      uid: user.uid,
      name: user.displayName || 'Guest',
      hotDogsEaten: 0,
      createdAt: serverTimestamp(),
    });
  }
};

export const addHotDogForCurrentUser = async (user) => {
  if (!user) throw new Error('You must be signed in to add a hot dog.');

  const participantRef = getParticipantRef(user.uid);
  const globalStatsRef = getGlobalStatsRef();

  await updateDoc(participantRef, {
    hotDogsEaten: increment(1),
  });

  await updateDoc(globalStatsRef, {
    totalHotDogs: increment(1),
  });
};

export { collection, doc, getDoc, setDoc, updateDoc, increment, onSnapshot, serverTimestamp };
