"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Permanent_Marker } from "next/font/google";
import Image from "next/image";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// Cute font
const markerFont = Permanent_Marker({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-marker",
});

export default function Stats({ username }) {
  const [stats, setStats] = useState(null);
  const [readingHistory, setReadingHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch user stats
    fetch(`http://localhost:8000/stats/${username}`)
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => console.error(err));

    // Simulate reading history (replace with backend API if exists)
    const dummyHistory = [
      { day: "Mon", minutes: 30 },
      { day: "Tue", minutes: 45 },
      { day: "Wed", minutes: 20 },
      { day: "Thu", minutes: 50 },
      { day: "Fri", minutes: 40 },
      { day: "Sat", minutes: 60 },
      { day: "Sun", minutes: 35 },
    ];
    setReadingHistory(dummyHistory);
  }, [username]);

  if (loading) return <p className="text-center mt-20">Loading statistics...</p>;

  const xpPercentage = Math.min((stats.xp / 100) * 100, 100); // max level 5

  return (
    <div className="relative min-h-screen p-8 flex flex-col items-center justify-start overflow-hidden">
      {/* Background Image */}
      <Image
        src="/components/pink.jpg"
        alt="background"
        fill
        className="absolute -z-10 object-cover"
      />

      <h1
        className={`text-4xl mb-8 text-center text-pink-600 ${markerFont.variable}`}
      >
        Welcome, {stats.username}!
      </h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl mb-12">
        <Card className="p-6 bg-white/95 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold text-pink-500 mb-2">XP</h2>
          <p className="text-gray-700 text-lg">{stats.xp}</p>
          <div className="w-full h-3 bg-gray-200 rounded-full mt-2">
            <div
              className="h-3 bg-pink-400 rounded-full transition-all"
              style={{ width: `${xpPercentage}%` }}
            />
          </div>
        </Card>

        <Card className="p-6 bg-white/95 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold text-pink-500 mb-2">Level</h2>
          <p className="text-gray-700 text-lg">{stats.level}</p>
        </Card>

        <Card className="p-6 bg-white/95 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold text-pink-500 mb-2">Time Spent Reading</h2>
          <p className="text-gray-700 text-lg">
            {Math.floor(stats.time_spent_seconds / 60)} minutes
          </p>
        </Card>

        <Card className="p-6 bg-white/95 rounded-2xl shadow-lg">
          <h2 className="text-xl font-bold text-pink-500 mb-2">Articles Read</h2>
          <p className="text-gray-700 text-lg">{stats.articles_read}</p>
        </Card>
      </div>

      {/* Reading History Chart */}
      <div className="w-full max-w-5xl bg-white/95 p-6 rounded-2xl shadow-lg">
        <h2 className="text-xl font-bold text-pink-500 mb-4 text-center">
          Reading History (Minutes per Day)
        </h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={readingHistory}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="minutes"
              stroke="#ec4899"
              strokeWidth={3}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
