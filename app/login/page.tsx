"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogIn, Mail, Lock } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.message || "Login gagal");
      setLoading(false);
      return;
    }

    router.push("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background relative overflow-hidden px-4">
      {/* Animated Abstract Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary/20 blur-[120px] animate-pulse-soft" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-accent/20 blur-[120px] animate-pulse-soft" style={{ animationDelay: "1s" }} />
      </div>

      <div className="w-full max-w-md z-10 animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex p-3 bg-primary/10 rounded-2xl mb-4 text-primary ring-1 ring-primary/20 shadow-lg shadow-primary/20">
            <LogIn className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight font-heading text-foreground">Welcome Back</h1>
          <p className="text-muted-foreground mt-2 font-medium">Log in to SIMRS Rawat Jalan Admisi</p>
        </div>

        <Card className="glass-panel border-0 p-1 rounded-3xl overflow-hidden shadow-2xl">
          <div className="bg-card/40 backdrop-blur-md rounded-[22px] p-8 space-y-6 border border-white/20">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-semibold text-foreground/80 ml-1">
                  <Mail className="w-4 h-4 text-primary" /> Email Address
                </Label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@simrs.com"
                  className="h-12 rounded-xl bg-background/50 border-white/40 focus:bg-background transition-all"
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-semibold text-foreground/80 ml-1">
                  <Lock className="w-4 h-4 text-primary" /> Password
                </Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-12 rounded-xl bg-background/50 border-white/40 focus:bg-background transition-all"
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-destructive/10 text-destructive text-sm font-semibold rounded-xl border border-destructive/20 text-center animate-fade-in">
                {error}
              </div>
            )}

            <Button
              onClick={handleLogin}
              disabled={loading}
              className="w-full h-12 rounded-xl font-bold text-white text-base
                bg-primary hover:bg-primary/90 hover-lift border-0 shadow-lg shadow-primary/30"
            >
              {loading ? "Authenticating..." : "Sign In"}
            </Button>

            <p className="text-center text-sm font-medium text-muted-foreground mt-6">
              Don't have an account?{" "}
              <Link
                href="/register"
                className="text-primary hover:text-primary/80 transition-colors font-semibold underline-offset-4 hover:underline"
              >
                Create one
              </Link>
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
