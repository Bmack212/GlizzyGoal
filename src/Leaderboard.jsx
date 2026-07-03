import { useEffect, useMemo, useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, addHotDogForCurrentUser, ensureParticipantDoc, getGlobalStatsRef, getParticipantRef } from './FirebaseConfig';
import ProgressBar from './ProgressBar';

const GOAL = 250;
const COUNTDOWN_TARGET = new Date('2026-07-04T21:00:00-04:00').getTime();

const Leaderboard = () => {
  const [participants, setParticipants] = useState([]);
  const [globalTotal, setGlobalTotal] = useState(0);
  const [user, setUser] = useState(auth.currentUser);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [countdownParts, setCountdownParts] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        ensureParticipantDoc(nextUser).catch(() => {});
      }
    });

    const q = query(collection(db, 'participants'), orderBy('hotDogsEaten', 'desc'));
    const unsubscribeParticipants = onSnapshot(q, (snapshot) => {
      setParticipants(snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() })));
    });

    const globalRef = getGlobalStatsRef();
    const unsubscribeStats = onSnapshot(globalRef, (snapshot) => {
      setGlobalTotal(snapshot.data()?.totalHotDogs || 0);
    });

    const countdownInterval = setInterval(() => {
      const diff = COUNTDOWN_TARGET - Date.now();
      if (diff <= 0) {
        setCountdownParts({ days: '00', hours: '00', minutes: '00', seconds: '00' });
        clearInterval(countdownInterval);
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setCountdownParts({
        days: String(days).padStart(2, '0'),
        hours: String(hours).padStart(2, '0'),
        minutes: String(minutes).padStart(2, '0'),
        seconds: String(seconds).padStart(2, '0'),
      });
    }, 1000);

    return () => {
      unsubscribeAuth();
      unsubscribeParticipants();
      unsubscribeStats();
      clearInterval(countdownInterval);
    };
  }, []);

  const currentUserEntry = useMemo(() => {
    return participants.find((p) => p.uid === user?.uid) || null;
  }, [participants, user]);

  const signUpOrIn = async (mode) => {
    setLoading(true);
    setError('');

    try {
      if (!email || !password) {
        throw new Error('Please enter both email and password.');
      }

      const credential = mode === 'signup'
        ? await createUserWithEmailAndPassword(auth, email, password)
        : await signInWithEmailAndPassword(auth, email, password);

      const userProfile = credential.user;
      if (displayName) {
        const ref = getParticipantRef(userProfile.uid);
        await updateDoc(ref, { name: displayName });
      }

      await ensureParticipantDoc(userProfile);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAddHotDog = async () => {
    if (!user) {
      setError('Please sign in first.');
      return;
    }

    try {
      setError('');
      await addHotDogForCurrentUser(user);
    } catch (err) {
      setError(err.message || 'Unable to add hot dog.');
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(179,25,66,0.16),_transparent_25%),linear-gradient(135deg,_#ffffff_0%,_#fff5f7_35%,_#f2f8ff_100%)] p-3 text-[#0A3161] sm:p-6 lg:p-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 rounded-[2rem] border border-[#B31942]/20 bg-[#FFFFFF] p-3 shadow-[0_20px_60px_rgba(10,49,97,0.16)] sm:p-6 lg:p-8">
        <header className="overflow-hidden rounded-[1.5rem] bg-gradient-to-r from-[#0A3161] via-[#14508d] to-[#B31942] p-4 text-[#FFFFFF] shadow-glow sm:p-6 lg:p-8">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="text-center lg:text-left">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#B31942] sm:text-sm">🎆 4th of July Challenge</p>
              <h1 className="mt-3 text-4xl font-black tracking-tight text-[#B31942] sm:text-5xl lg:text-6xl">Glizzy</h1>
              <h1 className="mt-1 text-4xl font-black tracking-tight text-[#FFFFFF] sm:text-5xl lg:text-6xl"> Goal 🌭</h1>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 font-semibold text-[#FFFFFF] sm:text-base lg:mx-0">
                Help the nation reach 250 hot dogs. Fireworks are coming, and every bite counts! 🔥
              </p>
            </div>
            <div className="flex justify-center lg:justify-end">
              <img
                src="/images/GlizzySam.jpg"
                alt="Glizzy Sam"
                className="h-64 w-full max-w-[300px] rounded-[1.25rem] border-4 border-[#FFFFFF]/70 object-cover shadow-2xl sm:h-72"
              />
            </div>
          </div>
        </header>

        <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[1.5rem] border border-[#0A3161]/10 bg-gradient-to-br from-[#fdfefe] to-[#f5f9ff] p-4 sm:p-6">
            <div className="flex items-center gap-2 text-[#B31942]">
              <span className="text-xl">📈</span>
              <h2 className="text-xl font-bold sm:text-2xl">Collective Progress</h2>
            </div>
            <div className="mt-4">
              <ProgressBar current={globalTotal} goal={GOAL} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2 text-sm">
              <span className="rounded-full bg-[#0A3161] px-3 py-1 font-semibold text-[#FFFFFF]">Goal: {GOAL}</span>
              <span className="rounded-full bg-[#B31942] px-3 py-1 font-semibold text-[#FFFFFF]">🔥 {globalTotal} eaten so far</span>
            </div>

            <div className="mt-5 rounded-[1.25rem] border border-[#0A3161]/10 bg-gradient-to-r from-[#0A3161] to-[#17518f] p-4 text-center text-[#FFFFFF]">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#FFFFFF]">Countdown to fireworks</p>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {Object.entries(countdownParts).map(([unit, value]) => (
                  <div key={unit} className="rounded-2xl border border-[#FFFFFF]/20 bg-[#FFFFFF]/10 p-3 shadow-lg">
                    <p className="text-3xl font-black text-[#FFFFFF] sm:text-4xl">{value}</p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#DDEEFF]">
                      {unit}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[1.5rem] border border-[#0A3161]/10 bg-gradient-to-br from-[#0A3161] to-[#144b85] p-4 text-[#FFFFFF] shadow-lg sm:p-6">
            <div className="flex items-center gap-2">
              <span className="text-xl">🌭</span>
              <h2 className="text-xl font-bold sm:text-2xl">Your Hot Dog Account</h2>
            </div>
            {user ? (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-[#EAF4FF]">Signed in as <span className="font-semibold text-[#FFFFFF]">{user.email}</span></p>
                <div className="rounded-2xl bg-[#FFFFFF]/15 p-3">
                  <p className="text-sm uppercase tracking-[0.3em] text-[#EAF4FF]">Your total</p>
                  <p className="mt-1 text-3xl font-black">{currentUserEntry?.hotDogsEaten || 0}</p>
                </div>
                <button
                  onClick={handleAddHotDog}
                  className="w-full rounded-2xl bg-[#B31942] px-4 py-3 font-bold text-[#FFFFFF] transition hover:scale-[1.01] hover:bg-[#cf2a58]"
                >
                  Add a Hot Dog 🌭
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full rounded-2xl border border-[#FFFFFF]/25 bg-[#FFFFFF]/10 px-4 py-3 font-semibold text-[#FFFFFF] transition hover:bg-[#FFFFFF]/20"
                >
                  Sign Out ✌️
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-2xl border border-[#FFFFFF]/20 bg-[#FFFFFF]/10 px-3 py-3 text-[#FFFFFF] outline-none placeholder:text-[#DDEEFF]"
                />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full rounded-2xl border border-[#FFFFFF]/20 bg-[#FFFFFF]/10 px-3 py-3 text-[#FFFFFF] outline-none placeholder:text-[#DDEEFF]"
                />
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  placeholder="Password"
                  className="w-full rounded-2xl border border-[#FFFFFF]/20 bg-[#FFFFFF]/10 px-3 py-3 text-[#FFFFFF] outline-none placeholder:text-[#DDEEFF]"
                />
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    onClick={() => signUpOrIn('signup')}
                    className="flex-1 rounded-2xl bg-[#B31942] px-4 py-3 font-bold text-[#FFFFFF] transition hover:bg-[#cf2a58]"
                    disabled={loading}
                  >
                    {loading ? 'Working...' : 'Join 🎉'}
                  </button>
                  <button
                    onClick={() => signUpOrIn('signin')}
                    className="flex-1 rounded-2xl border border-[#FFFFFF]/25 bg-[#FFFFFF]/10 px-4 py-3 font-semibold text-[#FFFFFF] transition hover:bg-[#FFFFFF]/20"
                    disabled={loading}
                  >
                    {loading ? 'Working...' : 'Sign In 🔐'}
                  </button>
                </div>
              </div>
            )}
            {error ? <p className="mt-3 text-sm text-red-100">{error}</p> : null}
          </div>
        </section>

        <section className="rounded-[1.5rem] border border-[#0A3161]/10 bg-[#fdfefe] p-4 sm:p-6">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold text-[#B31942] sm:text-2xl">🏆 Leaderboard</h2>
            <span className="rounded-full bg-[#0A3161] px-3 py-1 text-sm font-semibold text-[#FFFFFF]">Live updates</span>
          </div>

          <div className="space-y-3">
            {participants.length === 0 ? (
              <p className="rounded-2xl bg-[#0A3161]/5 p-4 text-sm text-[#0A3161]/80">No participants yet. Join the challenge and become the first legend. 🎉</p>
            ) : (
              participants.map((participant, index) => (
                <div
                  key={participant.id}
                  className="flex items-center justify-between rounded-2xl border border-[#0A3161]/10 bg-gradient-to-r from-[#FFFFFF] to-[#ffe7ee] px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-[#0A3161]">#{index + 1} {participant.name}</p>
                    <p className="text-sm text-[#0A3161]/70">{participant.uid === user?.uid ? 'You' : 'Participant'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-[#B31942]">{participant.hotDogsEaten}</p>
                    <p className="text-xs uppercase tracking-[0.25em] text-[#0A3161]/60">hot dogs</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Leaderboard;
