"use client";

import React, { useEffect, useRef, useState } from "react";

/* ================= PARTICLE FX (hearts + trail + bursts) ================= */

type Particle = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  rot: number;
  vr: number;
  char: string;
};

function ParticleFX({
  burstSignal,
}: {
  burstSignal: { x: number; y: number; kind: "hearts" | "spark" } | null;
}) {
  const [particles, setParticles] = useState<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const idRef = useRef(1);

  const addParticles = (items: Particle[]) => {
    setParticles((prev) => [...prev, ...items]);
  };

  useEffect(() => {
    if (!burstSignal) return;
    const { x, y, kind } = burstSignal;
    const count = kind === "hearts" ? 22 : 18;

    const items: Particle[] = Array.from({ length: count }).map(() => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 3.4;
      return {
        id: idRef.current++,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (0.5 + Math.random() * 1.2),
        life: 1,
        size: kind === "hearts" ? 14 + Math.random() * 14 : 10 + Math.random() * 10,
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 10,
        char: kind === "hearts" ? "❤" : "✦",
      };
    });

    addParticles(items);
  }, [burstSignal]);

  useEffect(() => {
    let last = 0;
    const onMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - last < 18) return;
      last = now;

      const x = e.clientX;
      const y = e.clientY;

      const items: Particle[] = Array.from({ length: 2 }).map(() => ({
        id: idRef.current++,
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 1.2,
        vy: -0.6 - Math.random() * 1.2,
        life: 1,
        size: 10 + Math.random() * 10,
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 8,
        char: Math.random() < 0.7 ? "✦" : "❤",
      }));

      addParticles(items);
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    const step = () => {
      setParticles((prev) => {
        const next = prev
          .map((p) => {
            const nx = p.x + p.vx * 2.2;
            const ny = p.y + p.vy * 2.2;
            const nvy = p.vy + 0.03;
            const nlife = p.life - 0.018;

            return {
              ...p,
              x: nx,
              y: ny,
              vx: p.vx * 0.985,
              vy: nvy * 0.985,
              life: nlife,
              rot: p.rot + p.vr,
            };
          })
          .filter((p) => p.life > 0);

        return next;
      });

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      <AmbientHearts />
      {particles.map((p) => (
        <span
          key={p.id}
          style={{
            left: p.x,
            top: p.y,
            fontSize: `${p.size}px`,
            opacity: Math.max(0, p.life),
            transform: `translate(-50%, -50%) rotate(${p.rot}deg)`,
          }}
          className={`absolute select-none ${p.char === "❤" ? "fx-heart" : "fx-spark"}`}
        >
          {p.char}
        </span>
      ))}
    </div>
  );
}

function AmbientHearts() {
  const [items, setItems] = useState<
    { id: number; left: number; top: number; size: number; duration: number; delay: number; opacity: number }[]
  >([]);

  useEffect(() => {
    const arr = Array.from({ length: 22 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: 70 + Math.random() * 35,
      size: 10 + Math.random() * 20,
      duration: 10 + Math.random() * 16,
      delay: Math.random() * 8,
      opacity: 0.08 + Math.random() * 0.18,
    }));
    setItems(arr);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {items.map((s) => (
        <span
          key={s.id}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            fontSize: `${s.size}px`,
            opacity: s.opacity,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
          className="absolute animate-heartFloat select-none fx-heart"
        >
          ❤
        </span>
      ))}
    </div>
  );
}

/* ================= APP ================= */

export default function Home() {
  const [notesOpen, setNotesOpen] = useState(false);

  const [scene, setScene] = useState("intro");
  const [visible, setVisible] = useState(false);
  const [answer, setAnswer] = useState("");
  const correctAnswer = "13/02/2022";

  const [burstSignal, setBurstSignal] = useState<{ x: number; y: number; kind: "hearts" | "spark" } | null>(null);
  const burstAt = (x: number, y: number, kind: "hearts" | "spark") => setBurstSignal({ x, y, kind });

  /* ================= MUSIC ================= */

  const playlist = ["/music/song1.mp3", "/music/song2.mp3", "/music/song3.mp3"];
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [musicOn, setMusicOn] = useState(false);
  const [currentSong, setCurrentSong] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnded = () => setCurrentSong((prev) => (prev + 1) % playlist.length);
    audio.addEventListener("ended", onEnded);
    return () => audio.removeEventListener("ended", onEnded);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = playlist[currentSong];
    if (musicOn) audio.play().catch(() => setMusicOn(false));
  }, [currentSong]);

  const startMusicFromUserClick = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.src = playlist[currentSong];
    audio.loop = false;
    audio.volume = 0.35;
    try {
      await audio.play();
      setMusicOn(true);
    } catch {
      setMusicOn(false);
      alert("Tap the Music button (bottom-right) to start the sound 🎵");
    }
  };

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (musicOn) {
      audio.pause();
      setMusicOn(false);
    } else {
      try {
        await audio.play();
        setMusicOn(true);
      } catch {
        setMusicOn(false);
      }
    }
  };

  /* ================= TRANSITIONS ================= */

  useEffect(() => setVisible(true), []);
  const changeScene = (next: string) => {
    setVisible(false);
    setTimeout(() => {
      setScene(next);
      setVisible(true);
    }, 700);
  };

  const handleStart = async (e: React.MouseEvent<HTMLButtonElement>) => {
    setCurrentSong(0);
    await startMusicFromUserClick();
    burstAt(e.clientX, e.clientY, "spark");
    changeScene("valentine");
  };

  return (
    <main
      className={`text-white h-screen flex items-center justify-center transition-opacity duration-700 relative ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <ParticleFX burstSignal={burstSignal} />
      <AnniversaryCountdown
  label="⏳ Next Anniversary"
  targetISO="2027-02-13T00:00:00+05:30"
/>


      <audio ref={audioRef} playsInline preload="auto" />

      <button
        onClick={toggleMusic}
        className="fixed bottom-5 right-5 bg-white text-black px-4 py-2 rounded shadow hover:bg-gray-200 transition z-50"
      >
        {musicOn ? "⏸ Music" : "▶ Music"}
      </button>

      <button
  onClick={() => setNotesOpen(true)}
  className="fixed bottom-5 left-5 z-50 bg-white text-black px-4 py-2 rounded shadow hover:bg-gray-200 transition"
>
  💌 Notes
</button>


      <div className="absolute inset-0 -z-10">
        {scene === "intro" && <img src="/images/intro.jpg" className="w-full h-full object-cover" />}
        {scene === "login" && <img src="/images/login.jpg" className="w-full h-full object-cover" />}
        {scene === "welcome" && <img src="/images/welcome.jpg" className="w-full h-full object-cover" />}
        {scene === "valentine" && (
  <img
    src="/images/valentine-bg.webp"
    className="w-full h-full object-cover"
  />
)}

        <div className="absolute inset-0 bg-black/60"></div>
      </div>

      {/* INTRO */}
      {scene === "intro" && (
        <div className="text-center">
          <h1 className="text-6xl font-bold mb-6">Us</h1>
          <p className="text-gray-300 mb-10">3 Years. One Love. Infinite Future.</p>
          <button onClick={handleStart} className="bg-white text-black px-6 py-3 rounded hover:bg-gray-300 transition">
            ▶ Start
          </button>
        </div>
      )}

      {/* VALENTINE */}
      {scene === "valentine" && (
        <Valentine
          next={() => changeScene("login")}
          onYesBurst={(x, y) => burstAt(x, y, "hearts")}
        />
      )}

      {/* LOGIN */}
      {scene === "login" && (
        <div className="text-center max-w-md w-full px-6">
          <h1 className="text-5xl font-bold mb-6">Private Access</h1>
          <p className="text-gray-300 mb-8">When did I tell you I love you?</p>

          <input
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="DD/MM/YYYY"
            className="w-full px-4 py-3 text-black rounded mb-4"
          />

          <button
            onClick={(e) => {
              if (answer === correctAnswer) {
                burstAt(e.clientX, e.clientY, "hearts");
                changeScene("welcome");
              } else {
                burstAt(e.clientX, e.clientY, "spark");
                alert("Hint: A day that changed everything ❤️");
              }
            }}
            className="bg-white text-black px-6 py-3 rounded hover:bg-gray-300 transition w-full"
          >
            Enter
          </button>
        </div>
      )}

      {/* HOME */}
      {scene === "welcome" && (
        <div className="w-full h-full flex flex-col items-center justify-center gap-10 px-6">
          <div className="backdrop-blur-md bg-black/50 p-10 rounded-xl max-w-3xl text-center">
            <h1 className="text-5xl font-bold mb-4">Our Love Story ❤️</h1>
            <p className="text-gray-300 mb-6">
              Three years with you, yet every day feels like the first time I fell for you.
            </p>

            <div className="flex flex-wrap gap-3 justify-center">
              <button
                onClick={(e) => {
                  burstAt(e.clientX, e.clientY, "spark");
                  changeScene("timeline");
                }}
                className="bg-white text-black px-5 py-2 rounded hover:bg-gray-300 transition"
              >
                📖 Our Journey
              </button>

              <button
                onClick={(e) => {
                  burstAt(e.clientX, e.clientY, "hearts");
                  changeScene("bucket");
                }}
                className="bg-white text-black px-5 py-2 rounded hover:bg-gray-300 transition"
              >
                🪄 Our Bucket List
              </button>

              <button
  onClick={(e) => {
    burstAt(e.clientX, e.clientY, "spark");
    changeScene("game");
  }}
  className="bg-white text-black px-5 py-2 rounded hover:bg-gray-300 transition"
>
  🎮 Love Game
</button>

            </div>
          </div>


          {/* photos row stays */}
          <div>
            <h2 className="text-2xl font-semibold mb-4 text-center">Our Memories</h2>
            <div className="flex gap-4 overflow-x-auto pb-4">
              {["m1.jpg", "m2.jpg", "m3.jpg", "m4.jpg"].map((img, i) => (
                <img
                  key={i}
                  src={`/images/${img}`}
                  onClick={(e) => {
                    burstAt((e as any).clientX ?? 0, (e as any).clientY ?? 0, "spark");
                    changeScene(`movie${i + 1}`);
                  }}
                  className="h-40 rounded-lg cursor-pointer transform hover:scale-110 transition"
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TIMELINE */}
      {scene === "timeline" && <Timeline back={() => changeScene("welcome")} />}

      {/* BUCKET LIST */}
      {scene === "bucket" && <BucketList back={() => changeScene("welcome")} burstAt={burstAt} />}
        {scene === "game" && (
  <LoveGame
    back={() => changeScene("welcome")}
    burstAt={burstAt}
  />
)}


      {/* CINEMA */}
      {scene.startsWith("movie") && (
        <Cinema
          img={`/images/${scene.replace("movie", "m")}.jpg`}
          title={
            scene === "movie1"
              ? "The Day Everything Started ❤️"
              : scene === "movie2"
              ? "Our Beautiful Memory ✨"
              : scene === "movie3"
              ? "Laughing With You 😂"
              : "Forever With You 💍"
          }
          text={
            scene === "movie1"
              ? "That moment I realized my life was about to change forever."
              : scene === "movie2"
              ? "I wish I could freeze this moment and live inside it."
              : scene === "movie3"
              ? "My favourite sound in the world is your laugh."
              : "No matter where life takes us, I choose you."
          }
          back={() => changeScene("welcome")}
        />
      )}


      {notesOpen && (
  <div className="fixed inset-0 z-[90] flex items-center justify-center px-4">
    {/* dark overlay */}
    <div
      className="absolute inset-0 bg-black/75"
      onClick={() => setNotesOpen(false)}
    />

    {/* modal */}
    <div className="relative w-full max-w-5xl h-[85vh] rounded-2xl overflow-hidden border border-white/10 bg-black/60 backdrop-blur-md shadow-2xl">
      {/* header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <span className="text-white font-semibold">Love Notes 💖</span>

        <button
          onClick={() => setNotesOpen(false)}
          className="text-gray-300 hover:text-white transition"
        >
          ✕
        </button>
      </div>

      {/* pdf */}
      <iframe
        src="/notes/love-notes.pdf"
        className="w-full h-full"
        title="Love Notes PDF"
      />
    </div>
  </div>
)}

    </main>
  );
}

/* ================= VALENTINE ================= */

function Valentine({
  next,
  onYesBurst,
}: {
  next: () => void;
  onYesBurst: (x: number, y: number) => void;
}) {
  const [showYes, setShowYes] = useState(false);
  const [position, setPosition] = useState({ x: 200, y: 200 });

  const moveNo = () => {
    const padding = 120;
    const x = Math.random() * (window.innerWidth - padding);
    const y = Math.random() * (window.innerHeight - padding);
    setPosition({ x, y });
  };

  return (
    <div className="text-center">
      <h1 className="text-5xl font-bold mb-12">Will you be my Valentine? ❤️</h1>

      {!showYes && (
        <>
          <button
            onClick={(e) => {
              onYesBurst(e.clientX, e.clientY);
              setShowYes(true);
            }}
            className="bg-green-500 px-8 py-3 rounded hover:scale-110 transition"
          >
            YES 💖
          </button>

          <button
            onMouseEnter={moveNo}
            style={{ position: "fixed", left: position.x, top: position.y }}
            className="bg-red-500 px-8 py-3 rounded transition-all duration-200"
          >
            NO ❌
          </button>
        </>
      )}

      {showYes && (
        <div className="mt-10">
          <p className="text-2xl mb-6">I knew you would say YES 🥰</p>
          <button onClick={next} className="bg-white text-black px-6 py-3 rounded hover:bg-gray-300 transition">
            Continue 🔐
          </button>
        </div>
      )}
    </div>
  );
}

/* ================= CINEMA ================= */

function Cinema({
  img,
  title,
  text,
  back,
}: {
  img: string;
  title: string;
  text: string;
  back: () => void;
}) {
  return (
    <div className="absolute inset-0 flex items-center justify-center text-center">
      <img src={img} className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-black/70"></div>

      <div className="relative max-w-2xl px-6">
        <h1 className="text-5xl font-bold mb-6">{title}</h1>
        <p className="text-gray-300 mb-10">{text}</p>

        <button onClick={back} className="bg-white text-black px-6 py-3 rounded hover:bg-gray-300 transition">
          ⬅ Back to Home
        </button>
      </div>
    </div>
  );
}

/* ================= TIMELINE ================= */

function Timeline({ back }: { back: () => void }) {
  const images = [
    "/images/journey1.jpg",
    "/images/journey2.jpg",
    "/images/journey3.jpg",
    "/images/journey4.jpg",
    "/images/journey5.jpg",
  ];

  const events = [
    { title: "The Beginning ✨", text: "Two strangers slowly becoming one story." },
    { title: "First Conversations 💬", text: "Hours felt like minutes with you." },
    { title: "The Confession ❤️", text: "That day my heart officially became yours." },
    { title: "Growing Together 🌹", text: "Every challenge only made us stronger." },
    { title: "Our Future 💍", text: "This is only the trailer. Forever is waiting." },
  ];

  const [current, setCurrent] = useState(0);

  // Auto slide every 6 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % events.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 overflow-hidden">
      
      {/* Background Image */}
      <img
        src={images[current]}
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000"
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/65 backdrop-blur-sm"></div>

      {/* Content */}
      <div className="relative max-w-2xl z-10">
        <h1 className="text-5xl font-bold mb-10">Our Journey ❤️</h1>

        <div className="bg-black/50 p-8 rounded-xl">
          <h2 className="text-2xl mb-4">{events[current].title}</h2>
          <p className="text-gray-300">{events[current].text}</p>
        </div>

        <div className="flex gap-4 mt-8 justify-center">
          <button
            onClick={() =>
              setCurrent((prev) =>
                prev === 0 ? events.length - 1 : prev - 1
              )
            }
            className="bg-white text-black px-4 py-2 rounded"
          >
            ◀ Prev
          </button>

          <button
            onClick={() =>
              setCurrent((prev) => (prev + 1) % events.length)
            }
            className="bg-white text-black px-4 py-2 rounded"
          >
            Next ▶
          </button>
        </div>

        <button
          onClick={back}
          className="mt-10 text-gray-300 hover:text-white transition"
        >
          ⬅ Back to Home
        </button>
      </div>
    </div>
  );
}


/* ================= BUCKET LIST ================= */

type BucketItem = {
  id: string;
  title: string;
  type: "place" | "date" | "challenge";
  done: boolean;
  createdAt: number;
};

function BucketList({
  back,
  burstAt,
}: {
  back: () => void;
  burstAt: (x: number, y: number, kind: "hearts" | "spark") => void;
}) {
  const STORAGE_KEY = "love_bucket_list_v1";

  const [items, setItems] = useState<BucketItem[]>([]);
  const [text, setText] = useState("");
  const [type, setType] = useState<BucketItem["type"]>("place");
  const [filter, setFilter] = useState<"all" | BucketItem["type"] | "done" | "todo">("all");

  const suggestions: { label: string; type: BucketItem["type"] }[] = [
    { label: "Sunset picnic together", type: "date" },
    { label: "Try a fancy restaurant", type: "date" },
    { label: "Beach day + photos", type: "date" },
    { label: "Trip to Ella / Nuwara Eliya", type: "place" },
    { label: "Watch sunrise from a hill", type: "place" },
    { label: "Write letters & open later", type: "challenge" },
    { label: "Cook a new recipe together", type: "challenge" },
  ];

  // load
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  // save
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const addItem = (title: string, t: BucketItem["type"]) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const item: BucketItem = {
      id: crypto.randomUUID(),
      title: trimmed,
      type: t,
      done: false,
      createdAt: Date.now(),
    };
    setItems((prev) => [item, ...prev]);
  };

  const onAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    addItem(text, type);
    setText("");
    burstAt(e.clientX, e.clientY, "hearts");
  };

  const toggleDone = (id: string, e?: React.MouseEvent) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it))
    );
    if (e) burstAt(e.clientX, e.clientY, "spark");
  };

  const removeItem = (id: string, e?: React.MouseEvent) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
    if (e) burstAt(e.clientX, e.clientY, "spark");
  };

  const filtered = items.filter((it) => {
    if (filter === "all") return true;
    if (filter === "done") return it.done;
    if (filter === "todo") return !it.done;
    return it.type === filter;
  });

  // “slots” view — show empty placeholders to feel like a big list
  const slotCount = 18;
  const slots = Array.from({ length: slotCount }).map((_, i) => filtered[i] ?? null);

  const badge =
    type === "place" ? "📍 Place" : type === "date" ? "🍷 Date" : "🎯 Challenge";

  return (
  <div className="absolute inset-0 overflow-y-auto">
    {/* Background (fixed behind everything) */}
    <div className="fixed inset-0 -z-10">
      <img
        src="/images/bucket-bg.png"
        className="w-full h-full object-cover"
        draggable={false}
      />
      <div className="absolute inset-0 bg-black/40"></div>
    </div>

    {/* Page content */}
    <div className="min-h-screen flex items-start justify-center px-6 py-16">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-6">
          <h1 className="text-5xl font-bold mb-3">Our Bucket List 🪄</h1>
          <p className="text-gray-300">
            Add dreams. Mark them done. Build our future — one memory at a time.
          </p>
        </div>

        <div className="backdrop-blur-md bg-black/50 p-6 rounded-xl">
          {/* Add bar */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a place / date / challenge..."
              className="flex-1 px-4 py-3 text-black rounded"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  addItem(text, type);
                  setText("");
                }
              }}
            />

            <select
              value={type}
              onChange={(e) => setType(e.target.value as any)}
              className="px-4 py-3 rounded text-black"
            >
              <option value="place">📍 Place</option>
              <option value="date">🍷 Date</option>
              <option value="challenge">🎯 Challenge</option>
            </select>

            <button
              onClick={onAdd}
              className="bg-white text-black px-5 py-3 rounded hover:bg-gray-200 transition"
            >
              Add ✨
            </button>
          </div>

          {/* Suggestions */}
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  addItem(s.label, s.type);
                  burstAt(e.clientX, e.clientY, "hearts");
                }}
                className="text-sm bg-white/10 hover:bg-white/20 px-3 py-1 rounded-full transition"
              >
                + {s.label}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="mt-6 flex flex-wrap gap-2 justify-center">
            {(
              ["all", "todo", "done", "place", "date", "challenge"] as const
            ).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-full text-sm transition ${
                  filter === f
                    ? "bg-white text-black"
                    : "bg-white/10 hover:bg-white/20"
                }`}
              >
                {f === "all"
                  ? "All"
                  : f === "todo"
                  ? "To Do"
                  : f === "done"
                  ? "Done"
                  : f === "place"
                  ? "📍 Places"
                  : f === "date"
                  ? "🍷 Dates"
                  : "🎯 Challenges"}
              </button>
            ))}
          </div>

          {/* Slots grid */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {slots.map((it, idx) =>
              it ? (
                <div
                  key={it.id}
                  className={`p-4 rounded-lg border border-white/10 bg-black/40 hover:bg-black/50 transition ${
                    it.done ? "opacity-75" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm text-gray-300 mb-1">
                        {it.type === "place"
                          ? "📍 Place"
                          : it.type === "date"
                          ? "🍷 Date"
                          : "🎯 Challenge"}
                      </div>
                      <div
                        className={`text-lg ${
                          it.done
                            ? "line-through text-gray-300"
                            : "text-white"
                        }`}
                      >
                        {it.title}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={(e) => toggleDone(it.id, e)}
                        className="bg-white text-black px-3 py-1 rounded hover:bg-gray-200 transition text-sm"
                      >
                        {it.done ? "Undo" : "Done"}
                      </button>
                      <button
                        onClick={(e) => removeItem(it.id, e)}
                        className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded transition text-sm"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  key={`empty-${idx}`}
                  className="p-4 rounded-lg border border-white/10 bg-black/20 text-gray-500 flex items-center justify-center"
                >
                  Empty slot ✨
                </div>
              )
            )}
          </div>

          {/* Stats */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3 items-center justify-between text-gray-300">
            <div>
              <span className="text-white font-semibold">{items.length}</span>{" "}
              dreams saved •{" "}
              <span className="text-white font-semibold">
                {items.filter((i) => i.done).length}
              </span>{" "}
              completed ✅
            </div>
            <div className="text-sm">{badge} mode</div>
          </div>
        </div>

        {/* Back button (always reachable because page scrolls) */}
        <div className="text-center mt-8 pb-10">
          <button
            onClick={back}
            className="bg-white/20 backdrop-blur-md px-6 py-2 rounded hover:bg-white/30 transition"
          >
            ⬅ Back to Home
          </button>
        </div>
      </div>
    </div>
  </div>
);

}
/* ================= LOVE MINI GAME (HUD WHILE PLAYING) ================= */

function LoveGame({
  back,
  burstAt,
}: {
  back: () => void;
  burstAt: (x: number, y: number, kind: "hearts" | "spark") => void;
}) {
  type Difficulty = "easy" | "hard" | "insane";
  type Drop = {
    id: number;
    x: number;
    y: number;
    vy: number;
    vx: number;
    kind: "heart" | "broken";
    bornAt: number;
  };

  const GOAL = 50;
  const DURATION = 30;
  const LB_KEY = "love_game_leaderboard_v6";

  const [difficulty, setDifficulty] = useState<Difficulty>("hard");
  const [name, setName] = useState("My Love");

  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(DURATION);
  const [score, setScore] = useState(0);

  const [streak, setStreak] = useState(0);
  const [mult, setMult] = useState(1);

  const [leaderboard, setLeaderboard] = useState<
    { name: string; score: number; date: number }[]
  >([]);

  const [drops, setDrops] = useState<Drop[]>([]);
  const [playerX, setPlayerX] = useState(50);

  const dropsRef = useRef<Drop[]>([]);
  const playerXRef = useRef(50);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const multRef = useRef(1);
  const playingRef = useRef(false);
  const timeRef = useRef(DURATION);

  const idRef = useRef(1);
  const rafRef = useRef<number | null>(null);
  const catchAudioRef = useRef<HTMLAudioElement | null>(null);

  const difficultyConfig = (d: Difficulty) => {
    if (d === "easy")
      return { spawnMs: 520, fallMin: 0.55, fallMax: 0.9, brokenChance: 0.18, drift: 0.8 };
    if (d === "hard")
      return { spawnMs: 680, fallMin: 0.75, fallMax: 1.2, brokenChance: 0.26, drift: 1.2 };
    return { spawnMs: 780, fallMin: 0.95, fallMax: 1.55, brokenChance: 0.35, drift: 1.8 };
  };

  const bucketWidth = difficulty === "easy" ? 10 : difficulty === "hard" ? 8 : 6;
  const missPenalty = difficulty === "easy" ? 0 : difficulty === "hard" ? 1 : 2;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LB_KEY);
      if (raw) setLeaderboard(JSON.parse(raw));
    } catch {}
  }, []);

  const saveScore = (finalScore: number) => {
    const entry = {
      name: (name.trim() || "My Love").slice(0, 20),
      score: finalScore,
      date: Date.now(),
    };
    const next = [entry, ...leaderboard]
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
    setLeaderboard(next);
    try {
      localStorage.setItem(LB_KEY, JSON.stringify(next));
    } catch {}
  };

  // keyboard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!playingRef.current) return;
      const step = difficulty === "easy" ? 4.5 : difficulty === "hard" ? 5.2 : 6.2;

      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
        playerXRef.current = Math.max(3, playerXRef.current - step);
        setPlayerX(playerXRef.current);
      }
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
        playerXRef.current = Math.min(97, playerXRef.current + step);
        setPlayerX(playerXRef.current);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [difficulty]);

  // mobile drag
  const onPointerMove = (e: React.PointerEvent) => {
    if (!playingRef.current) return;
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    playerXRef.current = Math.max(3, Math.min(97, pct));
    setPlayerX(playerXRef.current);
  };

  const stopLoop = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };

  const playCatchSound = () => {
    const a = catchAudioRef.current;
    if (!a) return;
    try {
      a.currentTime = 0;
      a.volume = 0.35;
      a.play().catch(() => {});
    } catch {}
  };

  const startGame = async () => {
    // reset
    setDrops([]);
    dropsRef.current = [];

    setScore(0);
    scoreRef.current = 0;

    setStreak(0);
    streakRef.current = 0;

    setMult(1);
    multRef.current = 1;

    setTime(DURATION);
    timeRef.current = DURATION;

    playerXRef.current = 50;
    setPlayerX(50);

    setPlaying(true);
    playingRef.current = true;

    // prime sound
    try {
      const a = catchAudioRef.current;
      if (a) {
        a.volume = 0.35;
        await a.play();
        a.pause();
        a.currentTime = 0;
      }
    } catch {}

    const cfg = difficultyConfig(difficulty);
    let lastSpawn = performance.now();
    let lastSecond = performance.now();

    const loop = () => {
      if (!playingRef.current) return;
      const now = performance.now();

      // timer
      if (now - lastSecond >= 1000) {
        lastSecond = now;
        timeRef.current -= 1;
        setTime(timeRef.current);

        if (timeRef.current <= 0) {
          playingRef.current = false;
          setPlaying(false);
          stopLoop();
          saveScore(scoreRef.current);
          return;
        }
      }

      // spawn
      if (now - lastSpawn >= cfg.spawnMs) {
        lastSpawn = now;

        const isBroken = Math.random() < cfg.brokenChance;
        const edgeBias = Math.random() < 0.25;

        const x = edgeBias
          ? Math.random() < 0.5
            ? 6 + Math.random() * 10
            : 84 + Math.random() * 10
          : 10 + Math.random() * 80;

        dropsRef.current.push({
          id: idRef.current++,
          x,
          y: -6,
          vy: cfg.fallMin + Math.random() * (cfg.fallMax - cfg.fallMin),
          vx: (Math.random() - 0.5) * cfg.drift,
          kind: isBroken ? "broken" : "heart",
          bornAt: now,
        });

        dropsRef.current = dropsRef.current.slice(-52);
      }

      const left = playerXRef.current - bucketWidth / 2;
      const right = playerXRef.current + bucketWidth / 2;

      const catchY = 86;
      const band = 5.5;

      dropsRef.current = dropsRef.current
        .map((d) => ({
          ...d,
          y: d.y + d.vy * 2.2,
          x: Math.max(2, Math.min(98, d.x + d.vx)),
        }))
        .filter((d) => {
          // miss (off screen)
          if (d.y >= 110) {
            streakRef.current = 0;
            multRef.current = 1;
            setStreak(0);
            setMult(1);

            if (missPenalty > 0) {
              scoreRef.current = Math.max(0, scoreRef.current - missPenalty);
              setScore(scoreRef.current);
            }
            return false;
          }

          if (now - d.bornAt > 4200) return false;

          const inX = d.x >= left && d.x <= right;
          const inY = d.y >= catchY - band && d.y <= catchY + band;

          if (inX && inY) {
            if (d.kind === "broken") {
              streakRef.current = 0;
              multRef.current = 1;
              setStreak(0);
              setMult(1);

              scoreRef.current = Math.max(0, scoreRef.current - 2);
              setScore(scoreRef.current);

              burstAt(
                window.innerWidth * (playerXRef.current / 100),
                window.innerHeight * 0.86,
                "spark"
              );
            } else {
              streakRef.current += 1;
              if (streakRef.current >= 3) multRef.current = 2;

              setStreak(streakRef.current);
              setMult(multRef.current);

              scoreRef.current += 1 * multRef.current;
              setScore(scoreRef.current);

              burstAt(
                window.innerWidth * (playerXRef.current / 100),
                window.innerHeight * 0.86,
                "hearts"
              );
              playCatchSound();
            }
            return false;
          }

          return true;
        });

      setDrops([...dropsRef.current]);
      rafRef.current = requestAnimationFrame(loop);
    };

    stopLoop();
    rafRef.current = requestAnimationFrame(loop);
  };

  const endGame = () => {
    playingRef.current = false;
    setPlaying(false);
    stopLoop();
    saveScore(scoreRef.current);
  };

  useEffect(() => () => stopLoop(), []);

  const win = !playing && time !== DURATION && score >= GOAL;

  return (
    <div className="absolute inset-0 overflow-hidden" onPointerMove={onPointerMove}>
      <audio ref={catchAudioRef} src="/game/catch.mp3" preload="auto" />
      {/* Background Image */}
<div className="absolute inset-0 -z-10">
  <img
    src="/images/game-bg.jpg"
    className="w-full h-full object-cover"
  />
  <div className="absolute inset-0 bg-black/35"></div>
</div>


      {/* ✅ HUD ONLY WHILE PLAYING (NO BIG CARD) */}
      {playing && (
        <div className="fixed top-4 right-4 z-50 backdrop-blur-md bg-black/55 border border-white/10 rounded-xl px-4 py-3 text-left">
          <div className="text-xs text-gray-300">
            {difficulty === "easy" ? "Easy 🙂" : difficulty === "hard" ? "Hard 😈" : "Insane 🔥"}
          </div>
          <div className="text-white font-semibold">⏳ {time}s</div>
          <div className="text-white font-semibold">💖 {score}/{GOAL}</div>
          <div className="text-gray-200 text-sm">Combo {streak} • x{mult}</div>

          <button
            onClick={(e) => {
              burstAt(e.clientX, e.clientY, "spark");
              endGame();
            }}
            className="mt-2 bg-white text-black px-3 py-1 rounded hover:bg-gray-200 transition text-sm"
          >
            End
          </button>
        </div>
      )}

      {/* ✅ MENU/RESULT SCREEN ONLY WHEN NOT PLAYING */}
      {!playing && (
        <div className="absolute inset-0 flex items-center justify-center px-6">
          <div className="relative z-10 w-full max-w-4xl">
            <div className="backdrop-blur-md bg-black/55 rounded-xl p-6 text-center border border-white/10">
              <h1 className="text-5xl font-bold mb-2">Love Sky Catch 💘</h1>

              <p className="text-gray-300 mb-4">
                Catch ❤️, avoid 💔, and don’t miss too many.
                <br />
                Goal: <span className="text-white font-semibold">{GOAL}</span> in{" "}
                <span className="text-white font-semibold">{DURATION}s</span>.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 items-center justify-center mb-3">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="px-4 py-2 rounded text-black w-full sm:w-64"
                  placeholder="Name for leaderboard"
                />

                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  className="px-4 py-2 rounded text-black"
                >
                  <option value="easy">Easy 🙂</option>
                  <option value="hard">Hard 😈</option>
                  <option value="insane">Insane 🔥</option>
                </select>

                <button
                  onClick={(e) => {
                    burstAt(e.clientX, e.clientY, "spark");
                    startGame();
                  }}
                  className="bg-white text-black px-6 py-2 rounded hover:bg-gray-200 transition"
                >
                  Start 🎮
                </button>
              </div>

              {time !== DURATION && (
                <div className="mt-3">
                  {win ? (
                    <p className="text-2xl mb-2">You won 💖💖💖</p>
                  ) : (
                    <p className="text-2xl mb-2">So close 😘</p>
                  )}

                  <div className="flex gap-3 justify-center mt-3">
                    <button
                      onClick={(e) => {
                        burstAt(e.clientX, e.clientY, "spark");
                        startGame();
                      }}
                      className="bg-white text-black px-5 py-2 rounded hover:bg-gray-200 transition"
                    >
                      Play Again
                    </button>

                    <button
                      onClick={(e) => {
                        burstAt(e.clientX, e.clientY, "spark");
                        back();
                      }}
                      className="bg-white text-black px-5 py-2 rounded hover:bg-gray-200 transition"
                    >
                      Back
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* leaderboard */}
            <div className="mt-5 backdrop-blur-md bg-black/45 rounded-xl p-5 border border-white/10">
              <h2 className="text-xl font-semibold mb-3 text-center">🏆 Leaderboard</h2>
              {leaderboard.length === 0 ? (
                <p className="text-gray-300 text-center">No scores yet. She’ll be the first 💖</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {leaderboard.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between bg-black/40 border border-white/10 rounded-lg px-3 py-2"
                    >
                      <div className="truncate">
                        <span className="text-white font-semibold">
                          {i + 1}. {r.name}
                        </span>
                        <span className="text-gray-400 text-sm ml-2">
                          {new Date(r.date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-white font-bold">💖 {r.score}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-center mt-4">
                <button
                  onClick={(e) => {
                    burstAt(e.clientX, e.clientY, "spark");
                    back();
                  }}
                  className="text-gray-300 hover:text-white transition"
                >
                  ⬅ Back to Home
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* drops */}
      {playing &&
        drops.map((d) => (
          <div
            key={d.id}
            style={{
              position: "absolute",
              left: `${d.x}%`,
              top: `${d.y}%`,
              transform: "translate(-50%, -50%)",
              fontSize: 34,
            }}
          >
            {d.kind === "heart" ? "❤️" : "💔"}
          </div>
        ))}

      {/* player */}
      {playing && (
        <div
          style={{
            position: "absolute",
            left: `${playerX}%`,
            top: "90%",
            transform: "translate(-50%, -50%)",
            display: "flex",
            alignItems: "flex-end",
            gap: 8,
          }}
        >
          <img
            src="/game/girl.png"
            alt="girl"
            style={{ width: 92, height: "auto", userSelect: "none" }}
            draggable={false}
          />
          <span style={{ fontSize: 46, userSelect: "none" }}>🪣</span>
        </div>
      )}
    </div>
  );
}
function AnniversaryCountdown({
  targetISO,
  label = "Next Anniversary",
}: {
  targetISO: string; // e.g. "2027-02-13T00:00:00+05:30"
  label?: string;
}) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const target = new Date(targetISO).getTime();
  let diff = Math.max(0, target - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  diff -= days * (1000 * 60 * 60 * 24);
  const hours = Math.floor(diff / (1000 * 60 * 60));
  diff -= hours * (1000 * 60 * 60);
  const minutes = Math.floor(diff / (1000 * 60));
  diff -= minutes * (1000 * 60);
  const seconds = Math.floor(diff / 1000);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60]">
      <div className="backdrop-blur-md bg-black/55 border border-white/10 rounded-full px-4 py-2 shadow">
        <div className="text-xs text-gray-300 text-center">{label}</div>
        <div className="text-white font-semibold text-sm text-center">
          {days}d {pad(hours)}:{pad(minutes)}:{pad(seconds)}
        </div>
      </div>
    </div>
  );
}

