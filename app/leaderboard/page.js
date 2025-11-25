"use client";
import { useEffect, useState } from "react";

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8000/leaderboard")
      .then((res) => res.json())
      .then((data) => setLeaders(data.leaderboard));
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-4">Leaderboard</h1>
      <table className="table-auto w-full border">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-4 py-2">Rank</th>
            <th className="border px-4 py-2">Username</th>
            <th className="border px-4 py-2">XP</th>
          </tr>
        </thead>
        <tbody>
          {leaders.map((user, idx) => (
            <tr key={user.username}>
              <td className="border px-4 py-2">{idx + 1}</td>
              <td className="border px-4 py-2">{user.username}</td>
              <td className="border px-4 py-2">{user.xp}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
