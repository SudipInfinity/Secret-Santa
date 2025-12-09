import React, { useState, useEffect } from 'react';
import { Sparkles, Gift, Users, Calendar, DollarSign, Plus, Trash2, Copy, Check, Volume2, VolumeX, Star } from 'lucide-react';
import './App.css';

// Snowflake Component - Creates falling snow effect
const Snowflakes = () => {
  const snowflakes = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    animationDuration: 3 + Math.random() * 5,
    opacity: 0.3 + Math.random() * 0.7,
    size: 2 + Math.random() * 4,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {snowflakes.map((flake) => (
        <div
          key={flake.id}
          className="absolute rounded-full bg-white animate-fall"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animation: `fall ${flake.animationDuration}s linear infinite`,
            animationDelay: `${Math.random() * 5}s`,
          }}
        />
      ))}
    </div>
  );
};

// Main App Component
const SecretSantaApp = () => {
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
  const [copiedIndex, setCopiedIndex] = useState(null); // Which link was copied
  const [musicPlaying, setMusicPlaying] = useState(false); // Is music on?

  // Load saved data when page loads
  useEffect(() => {
    const saved = localStorage.getItem('secretSantaData');
    if (saved) {
      const data = JSON.parse(saved);
      setParticipants(data.participants || []);
      setAssignments(data.assignments || {});
      setBudget(data.budget || '50');
      setExchangeDate(data.exchangeDate || '');
      setCustomRules(data.customRules || '');
    }

    // Check if we're on a reveal page
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('reveal');
    if (id) {
      setRevealId(id);
      setView('reveal');
    }
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    if (view === 'home') {
      localStorage.setItem('secretSantaData', JSON.stringify({
        participants,
        assignments,
        budget,
        exchangeDate,
        customRules,
      }));
    }
  }, [participants, assignments, budget, exchangeDate, customRules, view]);

  // Function to add a new participant
  const addParticipant = () => {
    if (newName.trim()) {
      setParticipants([...participants, { name: newName.trim(), email: newEmail.trim() }]);
      setNewName('');
      setNewEmail('');
    }
  };

  // Function to remove a participant
  const removeParticipant = (index) => {
    setParticipants(participants.filter((_, i) => i !== index));
  };

  // Function to generate random assignments
  const generateAssignments = () => {
    if (participants.length < 2) {
      alert('Need at least 2 participants!');
      return;
    }

    const names = participants.map(p => p.name);
    let givers = [...names];
    let receivers = [...names];
    let newAssignments = {};
    let valid = false;

    // Keep shuffling until no one gets themselves
    while (!valid) {
      receivers = [...names].sort(() => Math.random() - 0.5);
      valid = true;
      newAssignments = {};

      for (let i = 0; i < givers.length; i++) {
        if (givers[i] === receivers[i]) {
          valid = false;
          break;
        }
        newAssignments[givers[i]] = receivers[i];
      }
    }

    // Create unique links for each participant
    const links = participants.map(p => {
      const id = Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
      return { 
        name: p.name, 
        email: p.email, 
        link: `${window.location.origin}${window.location.pathname}?reveal=${id}`, 
        id, 
        receiver: newAssignments[p.name] 
      };
    });

    setAssignments(newAssignments);
    setGeneratedLinks(links);

    // Save assignments for reveal pages
    const assignmentData = {};
    links.forEach(l => {
      assignmentData[l.id] = l.receiver;
    });
    localStorage.setItem('secretSantaAssignments', JSON.stringify(assignmentData));
  };

  // Function to copy link to clipboard
  const copyLink = (link, index) => {
    navigator.clipboard.writeText(link);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Function to reveal the assignment
  const revealAssignment = () => {
    const savedAssignments = JSON.parse(localStorage.getItem('secretSantaAssignments') || '{}');
    if (savedAssignments[revealId]) {
      setRevealed(true);
    }
  };

  // Function to reset everything
  const resetAll = () => {
    if (window.confirm('Reset everything? This cannot be undone!')) {
      localStorage.clear();
      setParticipants([]);
      setAssignments({});
      setGeneratedLinks([]);
      setBudget('50');
      setExchangeDate('');
      setCustomRules('');
    }
  };

  // REVEAL PAGE VIEW
  if (view === 'reveal') {
    const savedAssignments = JSON.parse(localStorage.getItem('secretSantaAssignments') || '{}');
    const receiver = savedAssignments[revealId];
    const savedData = JSON.parse(localStorage.getItem('secretSantaData') || '{}');

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900 relative overflow-hidden">
        <Snowflakes />
        
        <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
          <div className="max-w-2xl w-full">
            {!revealed ? (
              <div className="bg-black/40 backdrop-blur-xl rounded-3xl p-8 border-2 border-cyan-500/50 shadow-2xl shadow-cyan-500/20 animate-pulse-slow">
                <div className="text-center">
                  <div className="inline-block mb-6 relative">
                    <Gift className="w-32 h-32 text-cyan-400 animate-bounce" />
                    <div className="absolute inset-0 bg-cyan-400/20 blur-3xl rounded-full animate-pulse" />
                  </div>
                  <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-400 mb-4">
                    Your Secret Santa Match
                  </h1>
                  <p className="text-gray-300 text-lg mb-8">
                    Click the gift to reveal who you're giving to...
                  </p>
                  <button
                    onClick={revealAssignment}
                    className="px-12 py-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full text-white font-bold text-xl shadow-lg shadow-pink-500/50 hover:shadow-pink-500/80 transform hover:scale-105 transition-all duration-300 border-2 border-pink-400/50"
                  >
                    🎁 Reveal Now
                  </button>
                </div>
              </div>
            ) : receiver ? (
              <div className="bg-black/40 backdrop-blur-xl rounded-3xl p-8 border-2 border-green-500/50 shadow-2xl shadow-green-500/20 animate-fade-in">
                <div className="text-center">
                  <div className="mb-6 relative inline-block">
                    <Star className="w-24 h-24 text-yellow-400 animate-spin-slow" />
                    <div className="absolute inset-0 bg-yellow-400/30 blur-3xl rounded-full animate-pulse" />
                  </div>
                  <h2 className="text-4xl font-bold text-white mb-6">
                    🎅 You're Secret Santa for:
                  </h2>
                  <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-8 mb-6 transform hover:scale-105 transition-all duration-300 shadow-xl shadow-green-500/50">
                    <p className="text-5xl font-black text-white tracking-wide">
                      {receiver}
                    </p>
                  </div>
                  
                  {(savedData.budget || savedData.exchangeDate || savedData.customRules) && (
                    <div className="bg-white/10 rounded-2xl p-6 text-left border border-white/20 mt-6">
                      <h3 className="text-2xl font-bold text-cyan-400 mb-4 flex items-center gap-2">
                        <Sparkles className="w-6 h-6" />
                        Rules & Guidelines
                      </h3>
                      {savedData.budget && (
                        <p className="text-white mb-3 flex items-center gap-2">
                          <DollarSign className="w-5 h-5 text-green-400" />
                          <strong>Budget:</strong> ${savedData.budget}
                        </p>
                      )}
                      {savedData.exchangeDate && (
                        <p className="text-white mb-3 flex items-center gap-2">
                          <Calendar className="w-5 h-5 text-pink-400" />
                          <strong>Exchange Date:</strong> {savedData.exchangeDate}
                        </p>
                      )}
                      {savedData.customRules && (
                        <div className="text-white mt-4">
                          <p className="font-semibold mb-2">Additional Rules:</p>
                          <p className="text-gray-200 whitespace-pre-wrap">{savedData.customRules}</p>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <p className="text-gray-300 mt-6 text-sm">
                    🤫 Remember: Keep it secret, keep it magical!
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-black/40 backdrop-blur-xl rounded-3xl p-8 border-2 border-red-500/50 text-center">
                <p className="text-red-400 text-2xl">Invalid or expired link</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // HOME PAGE VIEW
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 relative overflow-hidden">
      <Snowflakes />
      
      {/* Music Toggle Button */}
      <button
        onClick={() => setMusicPlaying(!musicPlaying)}
        className="fixed top-4 right-4 z-50 p-3 bg-white/10 backdrop-blur-md rounded-full border border-white/20 hover:bg-white/20 transition-all"
      >
        {musicPlaying ? <Volume2 className="w-6 h-6 text-white" /> : <VolumeX className="w-6 h-6 text-white" />}
      </button>

      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-block relative mb-6">
            <h1 className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-yellow-400 animate-gradient">
              🎄 Secret Santa
            </h1>
            <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500/20 via-pink-500/20 to-yellow-500/20 blur-3xl -z-10 animate-pulse" />
          </div>
          <p className="text-xl text-gray-200 max-w-2xl mx-auto">
            Create magical gift exchanges with futuristic flair
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          
          {/* Left Column - Participants */}
          <div className="space-y-6">
            <div className="bg-black/40 backdrop-blur-xl rounded-3xl p-6 border-2 border-cyan-500/50 shadow-2xl shadow-cyan-500/20">
              <h2 className="text-3xl font-bold text-white mb-4 flex items-center gap-3">
                <Users className="w-8 h-8 text-cyan-400" />
                Participants
              </h2>
              
              <div className="space-y-3 mb-4">
                <input
                  type="text"
                  placeholder="Name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addParticipant()}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition-all"
                />
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addParticipant()}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/50 transition-all"
                />
                <button
                  onClick={addParticipant}
                  className="w-full px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl text-white font-bold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-cyan-500/50 transform hover:scale-105 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Add Participant
                </button>
              </div>

              <div className="space-y-2 max-h-96 overflow-y-auto">
                {participants.map((p, i) => (
                  <div
                    key={i}
                    className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-sm rounded-xl p-4 border border-white/20 flex items-center justify-between group hover:border-pink-400/50 transition-all"
                  >
                    <div>
                      <p className="text-white font-semibold">{p.name}</p>
                      {p.email && <p className="text-gray-300 text-sm">{p.email}</p>}
                    </div>
                    <button
                      onClick={() => removeParticipant(i)}
                      className="p-2 bg-red-500/20 rounded-lg hover:bg-red-500/40 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-4 text-center text-gray-300">
                {participants.length} participant{participants.length !== 1 ? 's' : ''} added
              </div>
            </div>

            {/* Rules Section */}
            <div className="bg-black/40 backdrop-blur-xl rounded-3xl p-6 border-2 border-pink-500/50 shadow-2xl shadow-pink-500/20">
              <h2 className="text-3xl font-bold text-white mb-4 flex items-center gap-3">
                <Sparkles className="w-8 h-8 text-pink-400" />
                Rules & Settings
              </h2>
              
              <div className="space-y-4">
                <div>
                  <label className="text-white font-semibold mb-2 flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-green-400" />
                    Budget Limit
                  </label>
                  <input
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/50 transition-all"
                  />
                </div>

                <div>
                  <label className="text-white font-semibold mb-2 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-blue-400" />
                    Exchange Date
                  </label>
                  <input
                    type="date"
                    value={exchangeDate}
                    onChange={(e) => setExchangeDate(e.target.value)}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/50 transition-all"
                  />
                </div>

                <div>
                  <label className="text-white font-semibold mb-2 block">
                    Custom Rules & Guidelines
                  </label>
                  <textarea
                    value={customRules}
                    onChange={(e) => setCustomRules(e.target.value)}
                    placeholder="e.g., Handmade gifts encouraged, No gag gifts, etc."
                    rows={4}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/50 transition-all resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Generation & Links */}
          <div className="space-y-6">
            <div className="bg-black/40 backdrop-blur-xl rounded-3xl p-6 border-2 border-yellow-500/50 shadow-2xl shadow-yellow-500/20">
              <h2 className="text-3xl font-bold text-white mb-4 flex items-center gap-3">
                <Gift className="w-8 h-8 text-yellow-400" />
                Generate Assignments
              </h2>
              
              <button
                onClick={generateAssignments}
                disabled={participants.length < 2}
                className="w-full px-8 py-4 bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 rounded-xl text-white font-black text-xl shadow-lg shadow-yellow-500/50 hover:shadow-yellow-500/80 transform hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mb-4"
              >
                ✨ Generate Secret Santa ✨
              </button>

              {generatedLinks.length > 0 && (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  <p className="text-green-400 font-semibold mb-3 flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    Assignments Generated!
                  </p>
                  {generatedLinks.map((item, i) => (
                    <div
                      key={i}
                      className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 backdrop-blur-sm rounded-xl p-4 border border-white/20"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-white font-bold">{item.name}</p>
                        <button
                          onClick={() => copyLink(item.link, i)}
                          className="px-3 py-1 bg-cyan-500/30 rounded-lg hover:bg-cyan-500/50 transition-all flex items-center gap-2"
                        >
                          {copiedIndex === i ? (
                            <>
                              <Check className="w-4 h-4 text-green-400" />
                              <span className="text-green-400 text-sm">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-white" />
                              <span className="text-white text-sm">Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.link}
                        readOnly
                        className="w-full px-3 py-2 bg-black/30 border border-white/10 rounded-lg text-gray-300 text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={resetAll}
              className="w-full px-6 py-3 bg-red-500/20 border-2 border-red-500/50 rounded-xl text-red-400 font-bold hover:bg-red-500/30 transition-all"
            >
              Reset Everything
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecretSantaApp;