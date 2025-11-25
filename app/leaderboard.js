"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";

export default function Leaderboard({ username, logout }) {
  const [board, setBoard] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8000/leaderboard")
      .then((res) => res.json())
      .then((data) => setBoard(data.leaderboard));
  }, []);

  return (
    <div>
      <Navbar username={username} logout={logout} />
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-4 text-pink-600">Leaderboard</h1>
        <ol className="bg-white p-4 rounded shadow space-y-2">
          {board.map((user, i) => (
            <li key={i} className="flex justify-between px-2 py-1 border-b">
              <span>{i + 1}. {user.username}</span>
              <span>{user.xp} XP</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
