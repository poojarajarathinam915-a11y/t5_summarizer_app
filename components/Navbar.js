"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Navbar({ username, logout }) {
  const router = useRouter();

  return (
    <div className="flex justify-between items-center p-4 bg-pink-100 shadow-md">
      <div className="text-lg font-bold text-pink-600">Readable</div>
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push("/leaderboard")}
          className="bg-white px-3 py-1 rounded shadow hover:bg-pink-200"
        >
          🏆 Leaderboard
        </button>
        <span className="font-semibold">{username}</span>
        <button
          onClick={logout}
          className="bg-red-400 px-3 py-1 rounded text-white hover:bg-red-500"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
