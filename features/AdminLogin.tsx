"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

function StationMark() {
    return (
        <svg viewBox="0 0 58 42" fill="none" aria-hidden="true" className="h-10 w-[55px] stroke-cyan-100 [stroke-width:1.45] [filter:drop-shadow(0_0_7px_rgba(111,196,255,.55))]">
            <ellipse cx="28" cy="21" rx="24" ry="8.5" transform="rotate(-26 28 21)" />
            <ellipse cx="28" cy="21" rx="13" ry="13" />
            <path d="M5 31 50 10" />
        </svg>
    );
}

export default function AdminLogin() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (loading) return;

        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const result: { success?: boolean; message?: string } = await response.json();

            if (!response.ok || !result.success) {
                setError(result.message ?? "Unable to sign in. Please try again.");
                return;
            }

            router.push("/admin/panel");
            router.refresh();
        } catch {
            setError("Could not connect. Check your connection and try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="relative mx-auto flex min-h-screen w-full max-w-[1440px] items-center px-5 py-12 sm:px-10 lg:px-16">
            <div className="grid w-full items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(390px,.9fr)] lg:gap-20">
                <section className="mx-auto w-full max-w-xl lg:mx-0" aria-labelledby="admin-welcome-title">
                    <a href="/" aria-label="Return to San Station portfolio" className="mb-14 inline-flex items-center gap-3 text-sm font-semibold tracking-[.2em] text-[#e4f1ff] no-underline">
                        <StationMark />
                        <span>SAN STATION</span>
                    </a>
                    <p className="mb-4 font-mono text-[10px] tracking-[.28em] text-cyan-300/75 sm:text-xs">PRIVATE ADMINISTRATION / 01</p>
                    <h1 id="admin-welcome-title" className="max-w-[13ch] font-display text-4xl font-semibold leading-[1.08] tracking-[-.055em] text-[#f2f8ff] sm:text-5xl lg:text-[clamp(3.4rem,6vw,5.3rem)]">
                        Welcome back<span className="text-cyan-300">.</span>
                    </h1>
                    <p className="mt-5 max-w-lg text-sm leading-7 text-slate-300/75 sm:text-base">
                        Sign in to manage the work, experience, and details behind San Station.
                    </p>
                    <div className="mt-10 hidden items-center gap-3 font-mono text-[10px] tracking-[.14em] text-slate-400/65 sm:flex">
                        <span className="h-px w-12 bg-cyan-300/50" />
                        <span>PRIVATE ACCESS | SAN STATION SYSTEMS</span>
                    </div>
                </section>

                <section aria-labelledby="admin-login-title" className="mx-auto w-full max-w-[470px] rounded-[22px] border border-cyan-200/20 bg-[#081625]/85 p-6 shadow-[0_24px_90px_rgba(0,0,0,.35),0_0_36px_rgba(26,145,210,.09)] backdrop-blur-xl sm:p-9">
                    <div className="mb-8 flex items-center justify-between gap-4 border-b border-cyan-100/10 pb-5">
                        <div>
                            <p className="mb-2 font-mono text-[9px] tracking-[.22em] text-cyan-300/65">ADMIN PORTAL</p>
                            <h2 id="admin-login-title" className="font-display text-2xl font-semibold tracking-[-.04em] text-white sm:text-[28px]">Sign in</h2>
                        </div>
                        <span className="inline-flex items-center gap-2 border border-emerald-300/15 bg-emerald-300/[.06] px-2.5 py-1.5 font-mono text-[9px] tracking-[.12em] text-emerald-200/80">
                            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_9px_rgba(110,231,183,.8)]" />
                            ADMIN
                        </span>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label htmlFor="admin-email" className="mb-2 block text-xs font-medium text-slate-200/85">Email address</label>
                            <input id="admin-email" name="email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={loading} placeholder="you@example.com" className="h-12 w-full border border-cyan-100/15 bg-[#030d18]/80 px-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/65 focus:ring-2 focus:ring-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-60" />
                        </div>
                        <div>
                            <label htmlFor="admin-password" className="mb-2 block text-xs font-medium text-slate-200/85">Password</label>
                            <input id="admin-password" name="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} disabled={loading} placeholder="Enter your password" className="h-12 w-full border border-cyan-100/15 bg-[#030d18]/80 px-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/65 focus:ring-2 focus:ring-cyan-300/10 disabled:cursor-not-allowed disabled:opacity-60" />
                        </div>

                        {error && (
                            <p role="alert" className="border border-rose-300/20 bg-rose-300/[.06] px-3 py-2.5 text-sm text-rose-200">
                                {error}
                            </p>
                        )}

                        <button type="submit" disabled={loading} aria-busy={loading} className="group mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 border border-cyan-200/65 bg-cyan-300 px-5 text-sm font-semibold text-[#04111d] shadow-[0_0_22px_rgba(64,194,238,.16)] transition hover:border-cyan-100 hover:bg-cyan-200 hover:shadow-[0_0_28px_rgba(64,194,238,.28)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200 disabled:cursor-wait disabled:opacity-75">
                            {loading && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-[#04111d]/30 border-t-[#04111d]" />}
                            {loading ? "Signing in..." : "Continue to admin"}
                        </button>
                    </form>

                    <p className="mt-6 flex items-center justify-center gap-2 text-center text-[11px] text-slate-400/65">
                        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5 text-cyan-200/65"><rect x="3" y="7" width="10" height="7" rx="1.5" stroke="currentColor" /><path d="M5.5 7V4.75a2.5 2.5 0 0 1 5 0V7" stroke="currentColor" strokeLinecap="round" /></svg>
                        Authorized access only
                    </p>
                </section>
            </div>
        </main>
    );
}