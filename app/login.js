"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import pinkImage from "../components/pink.jpg"; // adjust path if needed

export default function Welcome({ setUser }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Fade in effect after mount
    const timer = setTimeout(() => setVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = async () => {
    const res = await fetch("http://localhost:8000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.detail || "Login failed");
    } else {
      setUser(username);
      router.push("/summarizer");
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen overflow-hidden">
      {/* Background image */}
      <Image
        src={pinkImage}
        alt="Pink Background"
        fill
        priority
        className="object-cover -z-10"
      />

      {/* Soft pink overlay */}
      <div className="absolute inset-0 bg-pink-300/30 backdrop-blur-sm -z-10"></div>

      {/* Animated form card */}
      <div
        className={`transform transition-all duration-700 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        } bg-white/90 backdrop-blur-md p-8 rounded-3xl shadow-2xl w-96`}
      >
        <h1 className="text-4xl font-extrabold text-pink-500 mb-6 text-center">
          Welcome 🌸
        </h1>
        <p className="text-center text-pink-400 mb-4">
          Sign in to continue to your Summarizer
        </p>
        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="border border-pink-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-300 p-2 w-full mb-3 rounded-lg transition-all"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border border-pink-300 focus:border-pink-500 focus:ring-2 focus:ring-pink-300 p-2 w-full mb-4 rounded-lg transition-all"
        />
        <button
          onClick={handleLogin}
          className="w-full bg-pink-400 hover:bg-pink-500 text-white py-2 rounded-lg transition-colors duration-300 shadow-md"
        >
          Login
        </button>
        {error && (
          <p className="text-red-500 mt-3 text-center font-medium animate-pulse">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
