"use client";

import React, { useEffect, useRef, useState } from "react";
import { Flame, Heart, Home, MapPin, MessageCircleHeart, Sparkles, X } from "lucide-react";

interface Profile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  cityOrCollege: string;
  interests: string[];
  matchedAt?: string;
}

export default function CoyApp() {
  const [activeTab, setActiveTab] = useState<"home" | "discover">("discover");
  const [discoverSubView, setDiscoverSubView] = useState<"cards" | "matches">("cards");
  const [feed, setFeed] = useState<Profile[]>([]);
  const [matches, setMatches] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [matchedModalProfile, setMatchedModalProfile] = useState<Profile | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [feedRes, matchesRes] = await Promise.all([
          fetch("/feed", { cache: "no-store" }),
          fetch("/matches", { cache: "no-store" }),
        ]);
        const feedData = await feedRes.json();
        const matchesData = await matchesRes.json();
        setFeed(Array.isArray(feedData.profiles) ? feedData.profiles : []);
        setMatches(Array.isArray(matchesData.matches) ? matchesData.matches : []);
      } catch (error) {
        console.error("Failed to load Coy data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadInitialData();
  }, []);

  const currentCard = feed[0] || null;
  const nextCard = feed[1] || null;

  async function triggerSwipe(direction: "like" | "pass") {
    if (!currentCard || isSubmitting) return;
    setIsSubmitting(true);
    const swipedProfile = currentCard;

    setFeed((prev) => prev.filter((p) => p.id !== swipedProfile.id));
    setDragOffset({ x: 0, y: 0 });

    try {
      const res = await fetch("/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: swipedProfile.id, direction }),
      });
      const data = await res.json();
      if (data.matched && data.match) {
        setMatches((prev) => {
          if (prev.some((m) => m.id === data.match.id)) return prev;
          return [data.match, ...prev];
        });
        setMatchedModalProfile(data.match);
      }
    } catch (error) {
      console.error("Swipe failed:", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (isSubmitting || !currentCard) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startPointRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || !startPointRef.current) return;
    setDragOffset({
      x: e.clientX - startPointRef.current.x,
      y: (e.clientY - startPointRef.current.y) * 0.25,
    });
  }

  function handlePointerUp() {
    if (!isDragging) return;
    setIsDragging(false);
    startPointRef.current = null;
    if (dragOffset.x > 105) {
      triggerSwipe("like");
    } else if (dragOffset.x < -105) {
      triggerSwipe("pass");
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  }

  const rotateDeg = dragOffset.x * 0.06;
  const likeOpacity = Math.min(Math.max(dragOffset.x / 100, 0), 1);
  const passOpacity = Math.min(Math.max(-dragOffset.x / 100, 0), 1);

  return (
    <div className="min-h-screen bg-neutral-100 flex justify-center text-neutral-900 select-none">
      <div className="w-full max-w-md bg-white min-h-screen flex flex-col border-x border-neutral-200 shadow-sm relative">
        <header className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-neutral-100 shrink-0">
          <div className="text-2xl font-black tracking-tight flex items-center">
            <span>coy</span>
            <span className="text-[#FF3B7F]">.</span>
          </div>
          {activeTab === "discover" && (
            <div className="flex items-center bg-neutral-100 p-1 rounded-full border border-neutral-200">
              <button
                type="button"
                onClick={() => setDiscoverSubView("cards")}
                className={`px-3.5 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                  discoverSubView === "cards" ? "bg-[#FF3B7F] text-white" : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                Cards
              </button>
              <button
                type="button"
                onClick={() => setDiscoverSubView("matches")}
                className={`px-3.5 py-1 rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  discoverSubView === "matches" ? "bg-[#FF3B7F] text-white" : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                <span>Matches</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    discoverSubView === "matches" ? "bg-white text-[#FF3B7F]" : "bg-neutral-200 text-neutral-700"
                  }`}
                >
                  {matches.length}
                </span>
              </button>
            </div>
          )}
        </header>

        <main className="flex-1 flex flex-col overflow-hidden">
          {activeTab === "home" ? (
            <div className="flex-1 bg-white" aria-label="Home Tab" />
          ) : discoverSubView === "matches" ? (
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <div className="mb-4">
                <h1 className="text-xl font-extrabold">Your Matches</h1>
                <p className="text-xs text-neutral-500 mt-0.5">
                  Only mutual likes appear here. One-way likes stay completely private.
                </p>
              </div>
              {matches.length === 0 ? (
                <div className="mt-12 text-center border-2 border-dashed border-neutral-200 rounded-3xl p-8">
                  <div className="w-12 h-12 rounded-full bg-pink-50 text-[#FF3B7F] flex items-center justify-center mx-auto mb-3">
                    <MessageCircleHeart className="w-6 h-6" />
                  </div>
                  <h2 className="font-bold text-base">No matches yet</h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Keep swiping in Discover. When the feeling is mutual, they&apos;ll show up right here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDiscoverSubView("cards")}
                    className="mt-4 px-5 py-2.5 rounded-full bg-[#FF3B7F] text-white text-xs font-bold border-2 border-neutral-900 shadow-[2px_3px_0px_#171717] cursor-pointer"
                  >
                    Back to Discover
                  </button>
                </div>
              ) : (
                <div className="space-y-3 pb-6">
                  {matches.map((person) => (
                    <div
                      key={person.id}
                      className="flex items-center gap-3.5 p-3 rounded-2xl border-2 border-neutral-900 bg-white shadow-[2px_3px_0px_#171717]"
                    >
                      <img
                        src={person.photo}
                        alt={person.name}
                        className="w-16 h-16 rounded-xl object-cover border border-neutral-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-extrabold text-base truncate">
                            {person.name}, {person.age}
                          </h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-100 text-[#FF3B7F]">
                            Mutual
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 shrink-0" />
                          <span className="truncate">{person.cityOrCollege}</span>
                        </p>
                        <p className="text-xs text-neutral-700 mt-1 line-clamp-1">{person.bio}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between px-4 py-3">
              {loading ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="w-9 h-9 border-4 border-neutral-200 border-t-[#FF3B7F] rounded-full animate-spin" />
                </div>
              ) : !currentCard ? (
                <div className="flex-1 flex items-center justify-center px-3">
                  <div className="w-full text-center border-2 border-neutral-900 rounded-3xl p-8 bg-purple-50/50 shadow-[3px_4px_0px_#171717]">
                    <div className="w-14 h-14 rounded-full bg-[#FF3B7F] text-white flex items-center justify-center mx-auto mb-4 border-2 border-neutral-900">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <h2 className="text-xl font-extrabold">You&apos;ve seen everyone!</h2>
                    <p className="text-sm text-neutral-600 mt-2">
                      You&apos;ve swiped through all available profiles in Discover. Check your mutual matches anytime.
                    </p>
                    <button
                      type="button"
                      onClick={() => setDiscoverSubView("matches")}
                      className="mt-5 w-full py-3 rounded-full bg-[#FF3B7F] text-white font-bold text-sm border-2 border-neutral-900 shadow-[2px_3px_0px_#171717] cursor-pointer"
                    >
                      View Matches ({matches.length})
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative flex-1 min-h-[430px] max-h-[540px] w-full my-auto">
                    {nextCard && (
                      <div className="absolute inset-0 rounded-3xl overflow-hidden border-2 border-neutral-900 bg-neutral-100 scale-[0.96] translate-y-2 opacity-80 pointer-events-none">
                        <img
                          src={nextCard.photo}
                          alt={nextCard.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      </div>
                    )}
                    <div
                      onPointerDown={handlePointerDown}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerUp}
                      style={{
                        transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${rotateDeg}deg)`,
                        transition: isDragging ? "none" : "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
                        touchAction: "none",
                      }}
                      className="absolute inset-0 rounded-3xl overflow-hidden border-2 border-neutral-900 bg-neutral-900 shadow-[4px_5px_0px_#171717] cursor-grab active:cursor-grabbing"
                    >
                      <img
                        src={currentCard.photo}
                        alt={currentCard.name}
                        draggable={false}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />
                      <div
                        style={{ opacity: likeOpacity }}
                        className="absolute top-6 left-5 px-4 py-1.5 rounded-xl border-4 border-emerald-400 bg-black/40 text-emerald-300 font-black text-2xl tracking-wider -rotate-12 pointer-events-none"
                      >
                        LIKE
                      </div>
                      <div
                        style={{ opacity: passOpacity }}
                        className="absolute top-6 right-5 px-4 py-1.5 rounded-xl border-4 border-rose-500 bg-black/40 text-rose-400 font-black text-2xl tracking-wider rotate-12 pointer-events-none"
                      >
                        PASS
                      </div>
                      <div className="absolute bottom-0 inset-x-0 p-5 text-white pointer-events-none">
                        <div className="flex items-baseline gap-2">
                          <h2 className="text-2xl font-black tracking-tight">{currentCard.name}</h2>
                          <span className="text-xl font-semibold text-white/90">{currentCard.age}</span>
                        </div>
                        <p className="text-xs font-medium text-white/85 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-[#FF3B7F]" />
                          {currentCard.cityOrCollege}
                        </p>
                        <p className="text-sm text-white/90 mt-2.5 leading-snug">{currentCard.bio}</p>
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {currentCard.interests.map((interest) => (
                            <span
                              key={interest}
                              className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/15 border border-white/20"
                            >
                              {interest}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 pb-2 flex items-center justify-center gap-6">
                    <button
                      type="button"
                      onClick={() => triggerSwipe("pass")}
                      disabled={isSubmitting}
                      aria-label="Pass"
                      className="w-14 h-14 rounded-full bg-white text-neutral-800 border-2 border-neutral-900 shadow-[2px_3px_0px_#171717] flex items-center justify-center hover:bg-neutral-100 active:translate-y-0.5 transition disabled:opacity-50 cursor-pointer"
                    >
                      <X className="w-7 h-7 stroke-[2.75]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerSwipe("like")}
                      disabled={isSubmitting}
                      aria-label="Like"
                      className="w-16 h-16 rounded-full bg-[#FF3B7F] text-white border-2 border-neutral-900 shadow-[2px_3px_0px_#171717] flex items-center justify-center hover:brightness-105 active:translate-y-0.5 transition disabled:opacity-50 cursor-pointer"
                    >
                      <Heart className="w-7 h-7 fill-white" />
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </main>

        <nav className="border-t-2 border-neutral-900 bg-white px-6 py-2.5 flex items-center justify-around shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className="flex flex-col items-center gap-1 min-w-[76px] cursor-pointer"
          >
            <div
              className={`px-5 py-1.5 rounded-full transition ${
                activeTab === "home"
                  ? "bg-[#FF3B7F] text-white border-2 border-neutral-900"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <Home className="w-5 h-5" />
            </div>
            <span
              className={`text-[11px] font-bold ${
                activeTab === "home" ? "text-neutral-900" : "text-neutral-500"
              }`}
            >
              Home
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("discover");
              setDiscoverSubView("cards");
            }}
            className="flex flex-col items-center gap-1 min-w-[76px] cursor-pointer"
          >
            <div
              className={`px-5 py-1.5 rounded-full transition ${
                activeTab === "discover"
                  ? "bg-[#FF3B7F] text-white border-2 border-neutral-900"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <Flame className="w-5 h-5" />
            </div>
            <span
              className={`text-[11px] font-bold ${
                activeTab === "discover" ? "text-neutral-900" : "text-neutral-500"
              }`}
            >
              Discover
            </span>
          </button>
        </nav>

        {matchedModalProfile && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-5">
            <div className="w-full max-w-sm bg-white rounded-3xl border-2 border-neutral-900 p-6 text-center shadow-[4px_6px_0px_#FF3B7F]">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-100 text-[#FF3B7F] text-xs font-extrabold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>MUTUAL CRUSH</span>
              </div>
              <h2 className="text-3xl font-black tracking-tight">
                It&apos;s a match<span className="text-[#FF3B7F]">!</span>
              </h2>
              <p className="text-sm text-neutral-600 mt-1.5">
                You and <span className="font-bold text-neutral-900">{matchedModalProfile.name}</span> liked each other.
              </p>
              <div className="my-5 flex justify-center">
                <img
                  src={matchedModalProfile.photo}
                  alt={matchedModalProfile.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-[#FF3B7F] shadow-md"
                />
              </div>
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMatchedModalProfile(null);
                    setDiscoverSubView("matches");
                  }}
                  className="w-full py-3 rounded-full bg-[#FF3B7F] text-white font-bold text-sm border-2 border-neutral-900 shadow-[2px_3px_0px_#171717] cursor-pointer"
                >
                  View in Matches
                </button>
                <button
                  type="button"
                  onClick={() => setMatchedModalProfile(null)}
                  className="w-full py-2.5 rounded-full bg-neutral-100 text-neutral-800 font-bold text-xs hover:bg-neutral-200 cursor-pointer"
                >
                  Keep Swiping
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}