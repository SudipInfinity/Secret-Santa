'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import gsap from 'gsap';
import { Sparkles, Gift, Users, Calendar, Plus, Trash2, LoaderCircle, MailCheck, MailX, Upload } from 'lucide-react';
import Snowflakes from './Snowflakes';
import ChristmasLights from './ChristmasLights';
import Bunting from './Bunting';
import { parseCsv } from '../lib/csv.mjs';

const DATA_KEY = 'secretSantaData';
const ASSIGNMENTS_KEY = 'secretSantaAssignments';

// Safe localStorage reader: returns the fallback during server rendering
// and when the stored value is missing or corrupted.
const readStorage = (key, fallback) => {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

// URL-safe base64 helpers so a reveal link can carry its own data
// (receiver + exchange rules) and work on any device.
const encodePayload = (value) => {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const decodePayload = (value) => {
  if (!value) return null;
  try {
    const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
};

const CONFETTI_COLORS = ['#d64545', '#2f7d4f', '#e0a92e', '#fdf6e8', '#ec4899'];

const AVATAR_GRADIENTS = [
  'bg-gradient-to-br from-red-400 to-rose-600 text-white',
  'bg-gradient-to-br from-emerald-400 to-emerald-600 text-white',
  'bg-gradient-to-br from-amber-300 to-amber-500 text-slate-900',
  'bg-gradient-to-br from-sky-400 to-sky-600 text-white',
];

const CARD = 'rounded-[28px] border bg-white/80 p-5 shadow-xl shadow-pine-900/5 backdrop-blur-sm sm:p-6';
const INPUT = 'w-full rounded-xl border border-pine-900/15 bg-white px-4 py-3 text-sm text-pine-900 placeholder:text-pine-900/35 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-200/70';
const PRIMARY = 'inline-flex items-center justify-center gap-2 rounded-xl bg-ida-gradient px-5 py-3 text-sm font-bold text-slate-900 shadow-lg shadow-amber-500/20 transition hover:shadow-amber-400/40 hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none';
const CTA = 'inline-flex items-center justify-center gap-2 rounded-full bg-ida-gradient px-8 py-3.5 text-base font-bold text-slate-900 shadow-lg shadow-amber-500/25 transition hover:shadow-amber-400/50 hover:brightness-105 active:scale-[0.98] disabled:cursor-wait disabled:opacity-70';
const LABEL = 'mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-pine-900/50';

// True when a saved state actually holds an exchange (so an empty JSON
// file never shadows real data stored elsewhere).
const hasExchangeContent = (data) =>
  Boolean(
    data &&
      ((data.participants && data.participants.length > 0) ||
        (data.generatedLinks && data.generatedLinks.length > 0) ||
        (data.assignments && Object.keys(data.assignments).length > 0) ||
        data.customRules ||
        data.exchangeDate ||
        (data.budget && data.budget !== '50'))
  );

// Main App Component
const SecretSantaApp = () => {
  const searchParams = useSearchParams();

  // State variables - these hold our data
  const [view, setView] = useState('home'); // Which page to show
  const [participants, setParticipants] = useState([]); // List of people
  const [newName, setNewName] = useState(''); // Input for new name
  const [newEmail, setNewEmail] = useState(''); // Input for new email
  const [assignments, setAssignments] = useState({}); // Who gives to whom
  const [budget, setBudget] = useState('50'); // Budget limit
  const [exchangeDate, setExchangeDate] = useState(''); // When to exchange
  const [customRules, setCustomRules] = useState(''); // Custom rules text
  const [generatedLinks, setGeneratedLinks] = useState([]); // Generated shareable links
  const [revealId, setRevealId] = useState(''); // ID from URL for reveal page
  const [revealed, setRevealed] = useState(false); // Has the gift been revealed?
  const [rulesExpanded, setRulesExpanded] = useState(false); // Show the full rules text on the reveal card
  const [confetti, setConfetti] = useState([]); // Celebration confetti pieces
  const confettiTimeout = useRef(null); // Timer that clears the confetti
  const [revealing, setRevealing] = useState(false); // Gift unwrap animation in progress?
  const [hydrated, setHydrated] = useState(false); // Has saved data been loaded?
  const [serverState, setServerState] = useState(null); // State fetched from the JSON store
  const [emailSending, setEmailSending] = useState(false); // Are invitation emails being sent?
  const [emailResults, setEmailResults] = useState(null); // Per-participant email results
  const [emailError, setEmailError] = useState(''); // Email sending error message
  const [csvMessage, setCsvMessage] = useState(''); // Feedback from the CSV import
  const santaRef = useRef(null); // Flying Santa sleigh for the reveal
  const revealedCardRef = useRef(null); // Match card that wipes open

  // Load saved data when page loads: the JSON store on the server first,
  // falling back to this browser's localStorage.
  useEffect(() => {
    let active = true;

    const applyState = (data) => {
      if (!data) return;
      setParticipants(data.participants || []);
      setAssignments(data.assignments || {});
      setBudget(data.budget || '50');
      setExchangeDate(data.exchangeDate || '');
      setCustomRules(data.customRules || '');
      setGeneratedLinks(data.generatedLinks || []);
    };

    const load = async () => {
      let data = null;
      try {
        const response = await fetch('/api/state', { cache: 'no-store' });
        if (response.ok) {
          const stored = await response.json();
          if (hasExchangeContent(stored)) data = stored;
        }
      } catch {
        // No API (e.g. static hosting) - fall back to localStorage below
      }
      if (!data) data = readStorage(DATA_KEY, null);
      if (!active) return;
      applyState(data);
      setHydrated(true);
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  // Check if we're on a reveal page
  useEffect(() => {
    const id = searchParams.get('reveal');
    if (id) {
      setRevealId(id);
      setView('reveal');
    }
  }, [searchParams]);

  // On a reveal link without embedded data, fall back to the JSON store
  useEffect(() => {
    if (view !== 'reveal' || decodePayload(searchParams.get('data') || '')) return;
    let active = true;
    fetch('/api/state', { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : null))
      .then((stored) => {
        if (active && stored && Object.keys(stored).length > 0) setServerState(stored);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [view, searchParams]);

  // Save data whenever it changes (JSON store on the server + localStorage mirror).
  // Nothing is written before the initial load finishes, so refreshing can never
  // overwrite the saved data with empty defaults.
  useEffect(() => {
    if (!hydrated || view !== 'home') return;

    const state = {
      participants,
      assignments,
      budget,
      exchangeDate,
      customRules,
      generatedLinks,
    };

    window.localStorage.setItem(DATA_KEY, JSON.stringify(state));

    const timer = setTimeout(() => {
      fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      }).catch(() => {});
    }, 400);

    return () => clearTimeout(timer);
  }, [hydrated, participants, assignments, budget, exchangeDate, customRules, generatedLinks, view]);

  // Clean up the confetti timer if the component unmounts
  useEffect(() => () => {
    if (confettiTimeout.current) clearTimeout(confettiTimeout.current);
  }, []);

  // Fire a short burst of celebratory confetti
  const burstConfetti = () => {
    setConfetti(
      Array.from({ length: 60 }, (_, i) => ({
        id: `${Date.now()}-${i}`,
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 2.2 + Math.random() * 1.8,
        size: 6 + Math.random() * 6,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      }))
    );
    if (confettiTimeout.current) clearTimeout(confettiTimeout.current);
    confettiTimeout.current = setTimeout(() => setConfetti([]), 4500);
  };

  // Function to add a new participant (name and email are required)
  const addParticipant = () => {
    const name = newName.trim();
    const email = newEmail.trim();
    if (!name) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert('Please enter a valid email address.');
      return;
    }
    setParticipants([...participants, { name, email }]);
    setNewName('');
    setNewEmail('');
  };

  // Function to remove a participant
  const removeParticipant = (index) => {
    setParticipants(participants.filter((_, i) => i !== index));
  };

  // Import participants from a CSV file (columns: name, email)
  const importCsv = async (event) => {
    const file = event.target.files && event.target.files[0];
    event.target.value = ''; // Allow importing the same file again
    if (!file) return;

    const rows = parseCsv(await file.text());
    const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    const imported = [];
    let skipped = 0;

    rows.forEach((row, index) => {
      const name = (row[0] || '').trim();
      const email = (row[1] || '').trim();
      // Skip a header row like "name,email"
      if (index === 0 && /^name$/i.test(name) && /^e-?mail$/i.test(email)) return;
      if (!name || !isValidEmail(email)) {
        skipped++;
        return;
      }
      imported.push({ name, email });
    });

    const seen = new Set(participants.map((p) => `${p.name}|${p.email}`.toLowerCase()));
    const fresh = [];
    let duplicates = 0;
    imported.forEach((p) => {
      const key = `${p.name}|${p.email}`.toLowerCase();
      if (seen.has(key)) {
        duplicates++;
        return;
      }
      seen.add(key);
      fresh.push(p);
    });

    if (fresh.length > 0) setParticipants([...participants, ...fresh]);

    const parts = [`Imported ${fresh.length} participant${fresh.length === 1 ? '' : 's'}`];
    if (duplicates > 0) parts.push(`${duplicates} duplicate${duplicates === 1 ? '' : 's'} skipped`);
    if (skipped > 0) parts.push(`${skipped} invalid row${skipped === 1 ? '' : 's'} skipped`);
    setCsvMessage(`${parts.join(', ')}.`);
  };

  // Function to generate random assignments
  const generateAssignments = () => {
    if (participants.length < 2) {
      alert('Need at least 2 participants!');
      return;
    }

    // Shuffle by index until nobody is assigned to themselves.
    // Working with indexes (instead of names) also avoids an endless loop
    // when two participants share the same name.
    const indexes = participants.map((_, i) => i);
    let order = [];
    let valid = false;

    while (!valid) {
      order = [...indexes].sort(() => Math.random() - 0.5);
      valid = order.every((receiverIndex, giverIndex) => receiverIndex !== giverIndex);
    }

    const newAssignments = {};
    participants.forEach((p, i) => {
      newAssignments[p.name] = participants[order[i]].name;
    });

    // Create unique links for each participant
    const links = participants.map((p, i) => {
      const id = Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
      // Embed the giver, receiver and exchange rules in the link itself so
      // it works on the participant's own device (no shared localStorage).
      const data = encodePayload({
        giver: p.name,
        receiver: participants[order[i]].name,
        budget,
        exchangeDate,
        customRules,
      });
      return {
        name: p.name,
        email: p.email,
        link: `${window.location.origin}${window.location.pathname}?reveal=${id}&data=${data}`,
        id,
        receiver: participants[order[i]].name,
      };
    });

    setAssignments(newAssignments);
    setGeneratedLinks(links);

    // Save assignments for reveal pages
    const assignmentData = {};
    links.forEach((l) => {
      assignmentData[l.id] = l.receiver;
    });
    window.localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(assignmentData));
    burstConfetti();
    sendInvites(links);
  };

  // Send each participant their reveal link by email
  const sendInvites = async (links) => {
    setEmailSending(true);
    setEmailResults(null);
    setEmailError('');
    try {
      const response = await fetch('/api/send-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipients: links.map((l) => ({ name: l.name, email: l.email, link: l.link })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setEmailError(data.error || 'Could not send the emails.');
      } else {
        setEmailResults(data.results || []);
      }
    } catch {
      setEmailError('Could not send the emails.');
    } finally {
      setEmailSending(false);
    }
  };

  // Function to reveal the assignment (Santa flies in, then the card wipes open)
  const revealAssignment = () => {
    if (revealing || revealed) return;
    const payload = decodePayload(searchParams.get('data') || '');
    const savedAssignments = readStorage(ASSIGNMENTS_KEY, {});
    const serverAssignments = serverState && serverState.assignments;
    if ((payload && payload.receiver) || (serverAssignments && serverAssignments[revealId]) || savedAssignments[revealId]) {
      setRevealing(true);
    }
  };

  // Santa's flight across the screen
  useEffect(() => {
    if (!revealing) return;
    const width = window.innerWidth;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      setRevealed(true);
      setRevealing(false);
      burstConfetti();
      return;
    }

    const context = gsap.context(() => {
      const santa = santaRef.current;
      const timeline = gsap.timeline({ onComplete: () => setRevealing(false) });

      // Glide across the screen
      timeline.fromTo(
        santa,
        { x: -width * 0.8 },
        { x: width * 0.95, duration: 3.2, ease: 'power1.inOut' },
        0
      );

      // Gentle bob, like riding the wind
      timeline.to(
        santa,
        { y: -22, duration: 0.4, repeat: 7, yoyo: true, ease: 'sine.inOut' },
        0
      );

      // Subtle tilt back and forth
      timeline.fromTo(
        santa,
        { rotate: -5 },
        { rotate: 3, duration: 1.6, yoyo: true, repeat: 1, ease: 'sine.inOut' },
        0
      );

      // Depth: he grows as he passes the middle, then shrinks away
      timeline.fromTo(santa, { scale: 0.8 }, { scale: 1.05, duration: 1.6, ease: 'sine.in' }, 0);
      timeline.to(santa, { scale: 0.85, duration: 1.6, ease: 'sine.out' }, 1.6);

      // Wipe the match card open while Santa passes
      timeline.call(() => {
        setRevealed(true);
        burstConfetti();
      }, null, 1.5);
    });

    return () => context.revert();
  }, [revealing]);

  // Slide the match card in from the left, following Santa's flight.
  // (No clip-path here on purpose: clipping would hide the card's shadow
  // until the animation ends.)
  useEffect(() => {
    if (!revealed || !revealedCardRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tween = gsap.fromTo(
      revealedCardRef.current,
      { opacity: 0, x: -32, scale: 0.97 },
      {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 0.9,
        ease: 'power3.out',
        onComplete: () => gsap.set(revealedCardRef.current, { clearProps: 'transform,opacity' }),
      }
    );
    return () => tween.kill();
  }, [revealed]);

  // Function to reset everything
  const resetAll = () => {
    if (window.confirm('Reset everything? This cannot be undone!')) {
      window.localStorage.clear();
      setServerState(null);
      fetch('/api/state', { method: 'DELETE' }).catch(() => {});
      setParticipants([]);
      setAssignments({});
      setGeneratedLinks([]);
      setBudget('50');
      setExchangeDate('');
      setCustomRules('');
      setEmailResults(null);
      setEmailError('');
    }
  };

  // Confetti overlay shared by both views
  const confettiLayer = confetti.length > 0 && (
    <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden" aria-hidden="true">
      {confetti.map((piece) => (
        <span
          key={piece.id}
          className="absolute top-0 block rounded-sm animate-confetti"
          style={{
            left: `${piece.left}%`,
            width: `${piece.size}px`,
            height: `${piece.size * 0.45}px`,
            backgroundColor: piece.color,
            animationDuration: `${piece.duration}s`,
            animationDelay: `${piece.delay}s`,
          }}
        />
      ))}
    </div>
  );

  // Soft coloured glows behind the content
  const aurora = (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -top-40 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-emerald-300/25 blur-[120px]" />
      <div className="absolute -left-24 top-1/3 h-[320px] w-[320px] rounded-full bg-amber-200/45 blur-[100px]" />
      <div className="absolute -right-24 bottom-0 h-[360px] w-[360px] rounded-full bg-rose-300/25 blur-[110px]" />
    </div>
  );

  // REVEAL PAGE VIEW (end user)
  if (view === 'reveal') {
    const payload = decodePayload(searchParams.get('data') || '');
    const savedAssignments = readStorage(ASSIGNMENTS_KEY, {});
    const receiver =
      (payload && payload.receiver) ||
      (serverState && serverState.assignments && serverState.assignments[revealId]) ||
      savedAssignments[revealId];
    const savedData = payload || serverState || readStorage(DATA_KEY, {});
    const giver = payload && payload.giver;

    return (
      <div className="relative min-h-screen overflow-hidden bg-cream text-pine-900">
        <div className="candy-stripe h-1.5 w-full" aria-hidden="true" />
        {aurora}
        <Snowflakes />
        {confettiLayer}

        {/* Flying Santa */}
        {revealing && (
          <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2">
              <div ref={santaRef} className="relative w-[min(85vw,540px)] will-change-transform">
                <div className="absolute inset-x-10 inset-y-4 -z-10 rounded-full bg-amber-200/50 blur-3xl" aria-hidden="true" />
                <img src="/flying-santa.png" alt="" className="w-full -scale-x-100 drop-shadow-2xl" />
              </div>
            </div>
          </div>
        )}

        <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
          <div className="w-full max-w-xl">
            <div className="mb-1 flex justify-center">
              <Bunting count={9} />
            </div>
            <div className="flex justify-center">
              <ChristmasLights count={10} />
            </div>

            {!revealed ? (
              <div className="rounded-[32px] border border-pine-900/10 bg-white/90 p-6 text-center shadow-2xl shadow-pine-900/10 backdrop-blur-xl sm:p-10">
                {giver && <p className="text-sm font-semibold text-red-600">Hey {giver} 👋</p>}
                <div className="relative mx-auto my-6 inline-block">
                  <button onClick={revealAssignment} disabled={revealing} aria-label="Reveal your Secret Santa match">
                    <Gift
                      className={`h-28 w-28 text-amber-500 transition-transform sm:h-32 sm:w-32 ${
                        revealing ? 'animate-unwrap' : 'animate-shake hover:scale-110'
                      }`}
                    />
                  </button>
                  <div className="pointer-events-none absolute inset-0 rounded-full bg-amber-300/30 blur-3xl animate-pulse" />
                </div>
                <h1 className="mx-auto max-w-sm font-display text-3xl font-black leading-tight text-pine-900 sm:text-4xl">
                  You&apos;ve got a <span className="italic text-red-600">Secret Santa</span>
                </h1>
                <p className="mt-3 text-sm text-pine-900/60">
                  Tap the gift to see who you&apos;re shopping for.
                </p>
                <button onClick={revealAssignment} disabled={revealing} className={`${CTA} mt-6`}>
                  {revealing ? '✨ Santa is on his way...' : '🎁 Reveal Now'}
                </button>
                <p className="mt-5 text-[10px] uppercase tracking-[0.3em] text-pine-900/30">No peeking</p>
              </div>
            ) : receiver ? (
              <div ref={revealedCardRef} className="relative mx-auto max-w-lg overflow-hidden rounded-[32px] bg-[#fffdf7] text-center shadow-2xl shadow-pine-900/30 ring-1 ring-pine-900/5">
                {/* Ribbon header */}
                <div className="h-2.5 bg-gradient-to-r from-red-500 via-rose-500 to-red-600" />

                <div className="px-5 pb-10 pt-5 sm:px-8">
                  {/* Top row: wax stamp + secret note */}
                  <div className="flex items-center gap-3 text-left">
                    <div className="relative h-16 w-16 shrink-0 -rotate-6" aria-hidden="true">
                      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-red-500 to-rose-700 shadow-md shadow-red-900/30" />
                      <div className="absolute inset-1 rounded-full border border-dashed border-cream/50" />
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-cream">
                        <span className="text-sm leading-none">🎄</span>
                        <span className="mt-0.5 font-display text-[7px] font-black uppercase leading-tight tracking-widest">
                          Merry<br />Christmas
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] italic text-pine-900/45">
                      🤫 Remember: Keep it secret, keep it magical!
                    </p>
                  </div>

                  <p className="mt-5 flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-red-600">
                    <span className="h-px w-8 bg-red-200" aria-hidden="true" />
                    You&apos;re Secret Santa for
                    <span className="h-px w-8 bg-red-200" aria-hidden="true" />
                  </p>

                  <h2 className="mt-3 font-display text-4xl font-black leading-tight text-pine-900 break-words sm:text-6xl">
                    {receiver}
                  </h2>
                  <div
                    className="mx-auto mt-3 h-1 w-16 rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-500"
                    aria-hidden="true"
                  />

                  {(savedData.budget || savedData.exchangeDate || savedData.customRules) && (
                    <div className="mt-5 rounded-2xl border border-pine-900/10 bg-cream/80 p-3.5 text-left sm:p-4">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.3em] text-pine-900/40">
                        Rules &amp; guidelines
                      </p>

                      <div className="divide-y divide-pine-900/5">
                        {savedData.budget && (
                          <div className="flex items-center justify-between gap-3 py-1.5 text-sm">
                            <span className="text-pine-900/50">Minimum budget</span>
                            <span className="font-bold text-amber-700">NPR {savedData.budget}</span>
                          </div>
                        )}
                        {savedData.exchangeDate && (
                          <div className="flex items-center justify-between gap-3 py-1.5 text-sm">
                            <span className="flex items-center gap-1 text-pine-900/50">
                              <Calendar className="h-3.5 w-3.5" /> Exchange date
                            </span>
                            <span className="font-semibold text-pine-900/80">{savedData.exchangeDate}</span>
                          </div>
                        )}
                        {savedData.customRules && (
                          <div className="py-1.5 text-sm">
                            <span className="text-pine-900/50">Additional rules</span>
                            <p className={`mt-0.5 whitespace-pre-wrap leading-relaxed text-pine-900/70 ${rulesExpanded ? '' : 'line-clamp-3'}`}>
                              {savedData.customRules}
                            </p>
                            {savedData.customRules.length > 120 && (
                              <button
                                onClick={() => setRulesExpanded(!rulesExpanded)}
                                className="mt-1 text-[11px] font-semibold text-red-600 hover:underline"
                              >
                                {rulesExpanded ? 'Show less' : 'Show more'}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-[32px] border border-pine-900/10 bg-white/90 p-8 text-center shadow-2xl shadow-pine-900/10 backdrop-blur-xl">
                <p className="text-5xl">🧦</p>
                <p className="mt-3 font-display text-2xl font-bold text-pine-900">This tag got lost in the snow</p>
                <p className="mt-2 text-sm text-pine-900/60">The link is invalid or has expired.</p>
                <a href="/" className={`${CTA} mt-6`}>
                  Start your own exchange
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Email feedback summary (organizer view)
  const sentCount = emailResults ? emailResults.filter((r) => r.sent).length : 0;
  const unsent = emailResults ? emailResults.filter((r) => !r.sent) : [];

  // HOME PAGE VIEW (organizer)
  return (
    <div className="relative min-h-screen overflow-hidden bg-cream text-pine-900">
      <div className="candy-stripe h-1.5 w-full" aria-hidden="true" />
      {aurora}
      <Snowflakes />
      {confettiLayer}

      {/* Santa's sleigh flying by */}
      <div
        className="fixed bottom-8 left-0 z-0 animate-sleigh text-3xl opacity-70 pointer-events-none select-none"
        aria-hidden="true"
      >
        🎅🛷
      </div>

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:pt-14">
        {/* Company logos - balanced so they read as one equal row */}
        <div className="mx-auto mb-8 flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <img
            src="/ida-logo-trimmed.svg"
            alt="Infinity Digital Agency"
            className="h-8 w-auto invert opacity-70 transition hover:opacity-100"
          />
          <img
            src="/ide-logo-trimmed.webp"
            alt="Infinity Development Enterprise"
            className="h-7 w-auto opacity-80 mix-blend-multiply transition hover:opacity-100"
          />
          <img
            src="/ilh-logo-trimmed.svg"
            alt="ILH"
            className="h-8 w-auto invert opacity-70 transition hover:opacity-100"
          />
          <img
            src="/onair-logo.svg"
            alt="On Air Solutions"
            className="h-10 w-auto opacity-80 mix-blend-multiply transition hover:opacity-100"
          />
        </div>

        {/* Hero */}
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <div className="mb-6 flex justify-center">
            <Bunting />
          </div>
          <h1 className="font-display text-5xl font-black leading-[0.95] tracking-tight text-pine-900 sm:text-6xl lg:text-7xl">
            Secret{' '}
            <span className="italic bg-gradient-to-r from-red-500 via-rose-500 to-red-600 bg-clip-text text-transparent">
              Santa
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm text-pine-900/60 sm:text-base">
            Draw names, set the rules, and send everyone a private link - all in one cosy place.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          {/* Left Column - Participants */}
          <section className={`${CARD} border-red-100`}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-pine-900">
                <Users className="h-5 w-5 text-red-500" />
                Participants
              </h2>
              <span className="rounded-full border border-pine-900/10 bg-white px-3 py-0.5 text-xs text-pine-900/60">
                {participants.length}
              </span>
            </div>

            <div className="mb-5 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                placeholder="Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addParticipant()}
                className={INPUT}
              />
              <input
                type="email"
                placeholder="Email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addParticipant()}
                className={INPUT}
              />
              <button onClick={addParticipant} className={`${PRIMARY} whitespace-nowrap`}>
                <Plus className="h-4 w-4" />
                Add
              </button>
            </div>

            <div className="mb-5">
              <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-pine-900/15 bg-white px-4 py-3 text-sm font-semibold text-pine-900/70 transition hover:border-gold/50 hover:bg-amber-50/60">
                <Upload className="h-4 w-4" />
                Import participants from CSV
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={importCsv}
                  className="hidden"
                />
              </label>
              <p className="mt-1.5 text-center text-[11px] text-pine-900/40">
                CSV columns: name, email
              </p>
              {csvMessage && (
                <p className="mt-1.5 text-center text-xs font-medium text-emerald-600">{csvMessage}</p>
              )}
            </div>

            <div className="space-y-2">
              {participants.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-pine-900/15 py-10 text-center">
                  <p className="text-4xl">🎁</p>
                  <p className="mt-2 text-sm font-semibold text-pine-900/80">No one here yet</p>
                  <p className="mt-1 text-xs text-pine-900/40">Add at least 2 people to start the draw</p>
                </div>
              ) : (
                participants.map((p, i) => (
                  <div
                    key={i}
                    className="group flex items-center gap-3 rounded-2xl border border-pine-900/[0.06] bg-white px-3 py-2.5 transition hover:border-gold/50 hover:bg-amber-50/60"
                  >
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold uppercase ${AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]}`}>
                      {p.name.charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-pine-900">{p.name}</p>
                      {p.email && <p className="truncate text-xs text-pine-900/40">{p.email}</p>}
                    </div>
                    <button
                      onClick={() => removeParticipant(i)}
                      aria-label={`Remove ${p.name}`}
                      className="rounded-lg p-2 text-pine-900/40 transition hover:bg-red-100 hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Right Column - Rules, Draw & Links */}
          <div className="space-y-6">
            {/* Rules */}
            <section className={`${CARD} border-emerald-100`}>
              <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-pine-900">
                <Sparkles className="h-5 w-5 text-emerald-600" />
                Rules &amp; settings
              </h2>

              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className={LABEL}>
                      <span className="font-bold text-red-600">NPR</span>
                      <span>Minimum Budget Limit</span>
                    </label>
                    <input
                      type="number"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label className={LABEL}>
                      <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Exchange Date</span>
                    </label>
                    <input
                      type="date"
                      value={exchangeDate}
                      onChange={(e) => setExchangeDate(e.target.value)}
                      className={INPUT}
                    />
                  </div>
                </div>

                <div>
                  <label className={`${LABEL} block`}>Custom Rules &amp; Guidelines</label>
                  <textarea
                    value={customRules}
                    onChange={(e) => setCustomRules(e.target.value)}
                    placeholder="e.g., Handmade gifts encouraged, No gag gifts, etc."
                    rows={3}
                    className={`${INPUT} resize-none`}
                  />
                </div>
              </div>
            </section>

            {/* The draw */}
            <section className={`${CARD} border-amber-200 bg-gradient-to-b from-amber-50 to-white`}>
              <h2 className="flex items-center gap-2 font-display text-xl font-bold text-pine-900">
                <Gift className="h-5 w-5 text-amber-500" />
                The draw
              </h2>
              <p className="mt-2 text-sm text-pine-900/50">Random pairing - nobody gets themselves.</p>

              <button
                onClick={generateAssignments}
                disabled={participants.length < 2 || emailSending}
                className={`${PRIMARY} mt-4 w-full py-3.5 text-base`}
              >
                ✨ Generate Secret Santa ✨
              </button>

              {participants.length < 2 && (
                <p className="mt-3 text-center text-xs text-pine-900/40">
                  Add at least 2 participants to unlock
                </p>
              )}

              {emailSending && (
                <div className="mt-4 flex animate-fade-in items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-700">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  <span>
                    Sending invitations to {generatedLinks.length} participant{generatedLinks.length === 1 ? '' : 's'}...
                  </span>
                </div>
              )}

              {emailError && (
                <div className="mt-4 flex animate-fade-in items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">
                  <MailX className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-semibold">Invitations could not be sent</p>
                    <p className="mt-0.5 text-red-500">{emailError}</p>
                  </div>
                </div>
              )}

              {emailResults && (
                <div
                  className={`mt-4 animate-fade-in rounded-xl border px-3 py-2.5 text-xs ${
                    unsent.length === 0
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border-amber-200 bg-amber-50 text-amber-700'
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    <MailCheck className="h-4 w-4 shrink-0" />
                    <p>
                      {unsent.length === 0
                        ? `Invitations sent to all ${emailResults.length} participants!`
                        : `Invitations sent to ${sentCount} of ${emailResults.length} participants.`}
                    </p>
                  </div>
                  {unsent.length === 0 ? (
                    <p className="mt-1 pl-6 opacity-80">
                      Ask everyone to check their inbox (and spam folder) 🎁
                    </p>
                  ) : (
                    <p className="mt-1 pl-6">
                      Not sent: {unsent
                        .map((r) => (r.reason === 'no-email' ? `${r.name} (no email)` : r.name))
                        .join(', ')}
                    </p>
                  )}
                </div>
              )}
            </section>

            <button
              onClick={resetAll}
              className="mx-auto flex items-center gap-1.5 text-xs text-pine-900/40 transition hover:text-red-500"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Start over
            </button>
          </div>
        </div>
      </main>

      <footer className="relative z-10 pb-8 text-center">
        <div className="mb-3 flex items-center justify-center gap-3 text-2xl" aria-hidden="true">
          <span className="animate-bobble">🎄</span>
          <span className="animate-bobble" style={{ animationDelay: '0.3s' }}>⛄</span>
          <span className="animate-bobble" style={{ animationDelay: '0.6s' }}>🎁</span>
          <span className="animate-bobble" style={{ animationDelay: '0.9s' }}>🦌</span>
          <span className="animate-bobble" style={{ animationDelay: '1.2s' }}>⭐</span>
        </div>
        <p className="text-xs text-pine-900/40">Merry Christmas &amp; happy gifting</p>
      </footer>
    </div>
  );
};

export default SecretSantaApp;
