"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const endpoint = isSignup ? "/signup" : "/login";
    try {
      const res = await fetch(`http://localhost:8000${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) throw new Error("Failed");
      await res.json();
      localStorage.setItem("username", username); // store login
      router.push("/"); // go to main summarizer
    } catch (err) {
      setError("Something went wrong");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-4">{isSignup ? "Sign Up" : "Log In"}</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="border p-2 w-full"
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border p-2 w-full"
        />
        <button className="bg-blue-500 text-white px-4 py-2 rounded">
          {isSignup ? "Sign Up" : "Log In"}
        </button>
      </form>
      <p
        className="text-blue-600 mt-2 cursor-pointer"
        onClick={() => setIsSignup(!isSignup)}
      >
        {isSignup ? "Already have an account? Log in" : "No account? Sign up"}
      </p>
      {error && <p className="text-red-500">{error}</p>}
    </div>
  );
}
