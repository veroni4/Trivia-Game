"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "register";

export function AuthPanel() {
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    if (mode === "register") {
      if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
        setError("Username must be 3 to 20 letters, numbers, or underscores.");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
    }

    const supabase = createClient();
    if (!supabase) {
      setError("Account sign-in is unavailable until Supabase is configured.");
      return;
    }

    setPending(true);
    try {
      if (mode === "register") {
        const validation = await fetch("/api/auth/validate-username", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
        });
        if (!validation.ok) {
          const result: unknown = await validation.json();
          const message =
            result && typeof result === "object" && "error" in result &&
            typeof result.error === "string"
              ? result.error
              : "Enter a valid username.";
          setError(message);
          return;
        }
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (signUpError) {
          setError(
            /username|profiles.*unique|duplicate/i.test(signUpError.message)
              ? "That username is taken. Try another."
              : signUpError.message,
          );
        } else if (data.session) {
          window.location.assign("/menu");
        } else {
          setMessage("Check your email to confirm your account, then log in.");
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError("Email or password is incorrect.");
        } else {
          window.location.assign("/menu");
        }
      }
    } catch {
      setError("We couldn't complete your account request. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="w-full rounded-2xl border border-border bg-surface p-6 sm:p-8">
      <div className="mb-6 flex gap-6 border-b border-border" role="group" aria-label="Account options">
        {(["login", "register"] as const).map((tab) => (
          <button
            type="button"
            aria-pressed={mode === tab}
            key={tab}
            onClick={() => {
              setMode(tab);
              setError("");
              setMessage("");
            }}
            className={`border-b-2 pb-3 text-sm font-medium ${
              mode === tab ? "border-accent text-text" : "border-transparent text-secondary"
            }`}
          >
            {tab === "login" ? "Log in" : "Register"}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-4">
        {mode === "register" && (
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm text-secondary">
              Username
            </label>
            <input
              id="username"
              name="username"
              autoComplete="username"
              minLength={3}
              maxLength={20}
              pattern="[A-Za-z0-9_]{3,20}"
              required
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              aria-describedby={error ? "auth-error" : undefined}
              className="min-h-11 w-full rounded-lg border border-border bg-bg-deep px-3 text-text"
            />
          </div>
        )}
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm text-secondary">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-describedby={error ? "auth-error" : undefined}
            className="min-h-11 w-full rounded-lg border border-border bg-bg-deep px-3 text-text"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm text-secondary">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            minLength={mode === "register" ? 8 : undefined}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-describedby={error ? "auth-error" : undefined}
            className="min-h-11 w-full rounded-lg border border-border bg-bg-deep px-3 text-text"
          />
        </div>
        {error && (
          <p id="auth-error" role="alert" className="text-sm text-wrong">
            {error}
          </p>
        )}
        {message && <p className="text-sm text-secondary" role="status">{message}</p>}
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 w-full rounded-lg bg-accent px-4 font-medium text-accent-text disabled:opacity-60"
        >
          {pending ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-secondary">
        {mode === "login" ? "New here?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
          className="font-medium text-accent-label underline underline-offset-2"
        >
          {mode === "login" ? "Register" : "Log in"}
        </button>
      </p>
    </section>
  );
}
