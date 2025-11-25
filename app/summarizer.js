"use client";

import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import Image from "next/image";
import { Atkinson_Hyperlegible, Permanent_Marker } from "next/font/google";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

// Fonts
const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
});
const markerFont = Permanent_Marker({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-marker",
});

export default function Summarizer({ username, logout }) {
  const router = useRouter();
  const [inputText, setInputText] = useState("");
  const [summaryText, setSummaryText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [score, setScore] = useState(0);
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [isListening, setIsListening] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);

  const utteranceRef = useRef(null);
  const [wordArray, setWordArray] = useState([]);
  const scoreIntervalRef = useRef(null);

  // Map XP to Level
  const calculateLevel = (xp) => {
    if (xp < 10) return 1;
    if (xp < 30) return 2;
    if (xp < 60) return 3;
    if (xp < 100) return 4;
    return 5;
  };

  // Fetch user XP on load
  useEffect(() => {
    const fetchUserXp = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/leaderboard");
        if (!res.ok) throw new Error("Network error while fetching leaderboard");
        const data = await res.json();
        const userData = data.leaderboard.find((u) => u.username === username);
        if (userData) {
          setXp(userData.xp);
          setLevel(calculateLevel(userData.xp));
        }
      } catch (err) {
        console.error("Failed to fetch XP", err);
      }
    };
    fetchUserXp();
  }, [username]);

  const handleSummarize = async () => {
    if (!inputText.trim()) return alert("Please enter text to summarize!");
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://127.0.0.1:8000/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, text: inputText.trim() }),
      });
      if (!res.ok) throw new Error("Failed to fetch summary");
      const data = await res.json();
      setSummaryText(data.summary);
      setWordArray(data.summary.split(" "));
      setXp(data.xp);
      setLevel(calculateLevel(data.xp));
    } catch (err) {
      console.error(err);
      setError("Failed to summarize. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const startListening = () => {
    if (!summaryText) return alert("No summary to read!");
    setIsListening(true);

    const utterance = new SpeechSynthesisUtterance(summaryText);
    utterance.rate = 0.9;
    utterance.pitch = 1.1;

    utterance.onboundary = (event) => {
      const charIndex = event.charIndex;
      const wordsUpToChar = summaryText.substring(0, charIndex).split(" ");
      setHighlightIndex(wordsUpToChar.length);
    };

    utterance.onend = async () => {
      if (scoreIntervalRef.current) {
        clearInterval(scoreIntervalRef.current);
        scoreIntervalRef.current = null;
      }
      setIsListening(false);
      setHighlightIndex(-1);

      // Update XP after listening (call summarize endpoint with empty text)
      try {
        const res = await fetch("http://127.0.0.1:8000/summarize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, text: "" }),
        });
        if (!res.ok) throw new Error("Failed to update XP after listening");
        const data = await res.json();
        setXp(data.xp);
        setLevel(calculateLevel(data.xp));
      } catch (err) {
        console.error(err);
      }
    };

    utteranceRef.current = utterance;
    speechSynthesis.speak(utterance);

    scoreIntervalRef.current = setInterval(() => {
      setScore((prev) => prev + 1);
    }, 5000);
  };

  const stopListening = () => {
    speechSynthesis.cancel();
    if (scoreIntervalRef.current) {
      clearInterval(scoreIntervalRef.current);
      scoreIntervalRef.current = null;
    }
    setIsListening(false);
    setHighlightIndex(-1);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(summaryText);
    alert("Summary copied!");
  };

  const progressPercentage = Math.min((score / 10) * 100, 100);

  return (
    <div>
      {/* Navbar with Leaderboard link */}
      <Navbar username={username} logout={logout} onLeaderboard={() => router.push("/leaderboard")} />

      <div
        className="relative min-h-screen p-8 overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: "url('/Cats.webp')" }}
      >
        {/* XP and Level Badge */}
        <div className="absolute top-10 right-10 bg-white/80 px-4 py-2 rounded-xl shadow-lg flex flex-col items-center">
          <span className="font-bold text-pink-500">Level {level}</span>
          <span className="text-gray-700 text-sm">XP: {xp}</span>
        </div>

        <Image src="/Cartoon1.jpeg" alt="cartoon" width={100} height={100} className="absolute top-10 left-10 animate-bounce-slow" />
        <Image src="/Cartoon2.webp" alt="cartoon" width={80} height={80} className="absolute bottom-20 right-20 animate-bounce-slow" />

        {/* Heading */}
        <div className="flex justify-center mb-8 relative">
          <div className="bg-white/90 px-10 py-5 rounded-3xl shadow-lg relative overflow-hidden">
            <h1 className={`text-4xl lg:text-5xl ${markerFont.variable} text-pink-600`}>
              Readable • Simplified Learning
            </h1>
            <p className="text-lg text-pink-400 mt-2 text-center font-bold">
              Dyslexia-friendly gamified reading
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 justify-center items-start">
          {/* Input */}
          <Card className="w-full lg:w-1/2 p-6 bg-white/95 rounded-2xl shadow-lg border-2 border-pink-200">
            <h2 className="text-xl font-bold mb-4 text-pink-500">Paste Your Text</h2>
            <Textarea
              placeholder="Paste your article here..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="h-96 mb-4 bg-pink-50 border border-pink-200 rounded-lg"
            />
            <Button
              className="bg-pink-400 hover:bg-pink-500 text-white rounded-lg px-4 py-2"
              onClick={handleSummarize}
              disabled={loading}
            >
              {loading ? "Summarizing..." : "Simplify Text"}
            </Button>
            {error && <p className="text-red-500 mt-2">{error}</p>}
          </Card>

          {/* Summary + Scorecard */}
          <Card className="w-full lg:w-1/2 p-6 bg-white rounded-2xl shadow-lg border-2 border-pink-200">
            <div className="flex justify-between mb-4">
              <h2 className="text-xl font-bold text-pink-500">Simplified Summary</h2>
              <div className="flex flex-col items-end">
                <div className="text-gray-700 font-semibold">
                  Score: {score} (5 sec = 1 point)
                </div>
                <div className="w-32 h-3 bg-gray-300 rounded-full mt-1">
                  <div
                    className="h-3 bg-green-400 rounded-full"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            <div
              className={`text-lg text-gray-900 mb-4 leading-relaxed tracking-wide ${atkinson.variable}`}
              style={{ lineHeight: "1.8", letterSpacing: "0.05em", minHeight: "24rem" }}
            >
              {wordArray.map((word, i) => (
                <span key={i} className={i === highlightIndex ? "bg-yellow-300" : ""}>
                  {word}{" "}
                </span>
              ))}
            </div>

            <div className="flex gap-4">
              <Button
                className="bg-pink-300 hover:bg-pink-400 text-white rounded-lg px-4 py-2"
                onClick={handleCopy}
                disabled={!summaryText}
              >
                Copy Summary
              </Button>
              <Button
                className="bg-green-400 hover:bg-green-500 text-white rounded-lg px-4 py-2"
                onClick={startListening}
                disabled={isListening || !summaryText}
              >
                Start Listening
              </Button>
              <Button
                className="bg-red-400 hover:bg-red-500 text-white rounded-lg px-4 py-2"
                onClick={stopListening}
                disabled={!isListening}
              >
                Stop Listening
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
} 