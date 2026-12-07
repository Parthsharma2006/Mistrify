"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Briefcase, Lock, Mail, Phone, User } from "lucide-react";
import { MistrifyLogo } from "@/components/shared/MistrifyLogo";
import { LocalitySelect } from "@/components/shared/LocalitySelect";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole =
    searchParams.get("role")?.toUpperCase() === "PROVIDER" ? "PROVIDER" : "CUSTOMER";
  const callbackUrl = searchParams.get("callbackUrl");

  const [role, setRole] = useState<"CUSTOMER" | "PROVIDER">(initialRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [locality, setLocality] = useState("Koramangala");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          role,
          locality,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        setLoading(false);
        return;
      }

      const signInRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (!signInRes || signInRes.error) {
        router.push("/auth/login");
        return;
      }

      if (role === "PROVIDER") {
        router.push("/provider/onboarding");
      } else if (callbackUrl) {
        router.push(callbackUrl);
      } else {
        router.push("/customer");
      }
      router.refresh();
    } catch {
      setError("Network error while creating account.");
      setLoading(false);
    }
  }

  return (
    <main className="flex-1 flex flex-col px-5 pt-5 pb-8 animate-screen-in">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/"
          className="w-10 h-10 rounded-full bg-white border border-[#ECE9F6] shadow-card flex items-center justify-center text-[#17152B]"
          aria-label="Back to welcome"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <MistrifyLogo size="sm" />
        <div className="w-10" />
      </div>

      <div className="space-y-1.5 mb-5">
        <h1 className="font-heading text-2xl font-extrabold text-[#17152B]">
          Create your account
        </h1>
        <p className="text-sm text-[#77738B]">
          Join Mistrify to book reliable home care or receive local service jobs.
        </p>
      </div>

      {/* Role Selector */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#EFEFF4] mb-5">
        <button
          type="button"
          onClick={() => setRole("CUSTOMER")}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            role === "CUSTOMER"
              ? "bg-white text-[#111022] shadow-sm"
              : "text-[#64617A]"
          }`}
        >
          <User className="w-4 h-4" />
          Customer
        </button>
        <button
          type="button"
          onClick={() => setRole("PROVIDER")}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            role === "PROVIDER"
              ? "bg-white text-[#111022] shadow-sm"
              : "text-[#64617A]"
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Service Master
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <Input
          label="Full name"
          placeholder="e.g. Rohan Deshmukh"
          value={name}
          onChange={(e) => setName(e.target.value)}
          leftIcon={<User className="w-4 h-4" />}
          required
        />

        <Input
          label="Mobile number"
          type="tel"
          placeholder="+91 98765 43210"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          leftIcon={<Phone className="w-4 h-4" />}
          required
        />

        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leftIcon={<Mail className="w-4 h-4" />}
          required
        />

        <LocalitySelect
          label="Your locality"
          value={locality}
          onChange={setLocality}
        />

        <Input
          label="Password"
          type="password"
          placeholder="Minimum 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leftIcon={<Lock className="w-4 h-4" />}
          minLength={6}
          required
        />

        {error && (
          <div className="rounded-2xl bg-[#FEECEC] border border-[#DC4545]/20 px-4 py-3 text-xs font-medium text-[#C63333]">
            {error}
          </div>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
          {role === "PROVIDER" ? "Continue to Master Setup" : "Create Account"}
        </Button>
      </form>

      <div className="text-center mt-5">
        <p className="text-xs text-[#77738B]">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-bold text-[#5925DC] hover:underline">
            Log In
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-[#77738B]">Loading...</div>}>
      <RegisterFormContent />
    </Suspense>
  );
}
