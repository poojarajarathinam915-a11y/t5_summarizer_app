"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Summarizer from "./summarizer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Image from "next/image";
import { Permanent_Marker, Atkinson_Hyperlegible } from "next/font/google";

// Fonts
const markerFont = Permanent_Marker({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-marker",
});
const atkinsonFont = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
});

export default function Home() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [error, setError] = useState("");
  const [isLogin, setIsLogin] = useState(true); // toggle login/signup
  const router = useRouter();

  const handleAuth = () => {
    if (!username.trim() || !password.trim()) {
      setError("Username and password are required!");
      return;
    }
    setIsLoggedIn(true);
    setError("");
  };

  const logout = () => {
    setIsLoggedIn(false);
    setUsername("");
    setPassword("");
  };

  const goToStats = () => {
    router.push("/stats");
  };

  if (isLoggedIn) {
    return <Summarizer username={username} logout={logout} />;
  }

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen">
      {/* Background Image */}
      <Image
        src="/pink.jpg"
        alt="Pink Background"
        fill
        className="object-cover"
        priority
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-pink-50/80"></div>

      

      {/* Card */}
      <Card className="relative z-10 p-8 rounded-3xl shadow-2xl w-96 bg-white/90 animate-fade-in">
        <h1
          className={`text-4xl mb-6 text-center ${markerFont.variable} text-pink-600 animate-bounce-slow`}
        >
          Welcome!
        </h1>
        <p className={`text-center mb-6 ${atkinsonFont.variable} text-pink-500`}>
          {isLogin
            ? "Login to simplify your reading"
            : "Sign up to start your journey!"}
        </p>

        <Input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="mb-4 border-pink-300"
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-4 border-pink-300"
        />

        {error && <p className="text-red-500 mb-2">{error}</p>}

        <Button
          className="w-full bg-pink-400 hover:bg-pink-500 text-white rounded-lg py-2 transition-all duration-300 transform hover:scale-105"
          onClick={handleAuth}
        >
          {isLogin ? "Login" : "Sign Up"}
        </Button>

        <p className="mt-4 text-center text-gray-700">
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <span
            className="text-pink-600 font-bold cursor-pointer hover:underline"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Sign Up" : "Login"}
          </span>
        </p>
      </Card>

      {/* Animations */}
      <style jsx>{`
        .animate-fade-in {
          animation: fadeIn 1s ease forwards;
        }
        .animate-bounce-slow {
          animation: bounce 2s infinite;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
      `}</style>
    </div>
  );
}
