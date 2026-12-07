"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Lock, Mail } from "lucide-react";
import { MistrifyLogo } from "@/components/shared/MistrifyLogo";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function doSignIn(targetEmail: string, targetPassword: string) {
    setError("");
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email: targetEmail,
        password: targetPassword,
        redirect: false,
      });

      if (!res || res.error) {
        setError("Invalid email or password. Please check and try again.");
        setLoading(false);
        return;
      }

      if (callbackUrl) {
        router.push(callbackUrl);
        router.refresh();
        return;
      }

      // Fetch session to route by role
      const sessRes = await fetch("/api/auth/session");
      const sess = await sessRes.json();
      const role = sess?.user?.role;
      router.push(role === "PROVIDER" ? "/provider" : "/customer");
      router.refresh();
    } catch {
      setError("Could not sign in right now. Please try again.");
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    doSignIn(email, password);
  }

  return (
    <main className="flex-1 flex flex-col px-5 pt-5 pb-8 animate-screen-in">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/"
          className="w-10 h-10 rounded-full bg-white border border-black/[0.08] shadow-card flex items-center justify-center text-[#111022]"
          aria-label="Back to welcome"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <MistrifyLogo size="sm" />
        <div className="w-10" />
      </div>

      <div className="space-y-1.5 mb-6">
        <h1 className="font-heading text-2xl font-extrabold text-[#17152B]">
          Welcome back
        </h1>
        <p className="text-sm text-[#77738B]">
          Sign in to manage your home service bookings or jobs.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="w-4 h-4" />}
          required
        />
        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock className="w-4 h-4" />}
          required
        />

        {error && (
          <div className="rounded-2xl bg-[#FEECEC] border border-[#DC4545]/20 px-4 py-3 text-xs font-medium text-[#C63333]">
            {error}
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
          Log In
        </Button>
      </form>

      <div className="text-center mt-4">
        <p className="text-xs text-[#77738B]">
          New to Mistrify?{" "}
          <Link
            href={
              callbackUrl
                ? `/auth/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
                : "/auth/register"
            }
            className="font-bold text-[#5925DC] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#77738B]">Loading...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
