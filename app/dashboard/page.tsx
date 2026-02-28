// "use client";

// import React, { useEffect, useMemo, useRef, useState } from "react";
// import Link from "next/link";
// import { signIn, signOut, useSession } from "next-auth/react";

// export default function AeternaOrdinis() {
//   const [menuOpen, setMenuOpen] = useState(false);
//   const { data: session } = useSession();

//   // YouTube table state
//   const [ytLoading, setYtLoading] = useState(false);
//   const [ytError, setYtError] = useState<string | null>(null);
//   const [ytRows, setYtRows] = useState<any[]>([]);

//   const nav = useMemo(
//     () =>
//       [
//         { id: "credo", label: "J.R.P Televisionとは" },
//         { id: "sigils", label: "Channel" },
//         { id: "tenets", label: "思想" },
//         { id: "oracles", label: "Oracles" },
//         { id: "join", label: "お問い合わせ" },
//       ] as const,
//     []
//   );

//   const scrollTo = (id: string) => {
//     const el = document.getElementById(id);
//     if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
//     setMenuOpen(false);
//   };

//   const fetchYoutube = async () => {
//     setYtLoading(true);
//     setYtError(null);
//     try {
// 　　　　　　const res = await fetch("/api/youtube/revenu", { cache: "no-store" });      if (!res.ok) {
//         const j = await res.json().catch(() => ({}));
//         if (res.status === 401) throw new Error("YouTube連携するために Google ログインが必要です。");
//         throw new Error(j?.error ?? "取得に失敗しました");
//       }
//       const data = await res.json();
//       setYtRows(data.rows ?? []);
//     } catch (e: any) {
//       setYtError(e?.message ?? "エラー");
//     } finally {
//       setYtLoading(false);
//     }
//   };

//   // Parallax background
//   const heroBgRef = useRef<HTMLDivElement | null>(null);
//   useEffect(() => {
//     const el = heroBgRef.current;
//     if (!el) return;

//     let raf = 0;
//     let targetX = 0;
//     let targetY = 0;
//     let currentX = 0;
//     let currentY = 0;

//     const strength = 14;
//     const ease = 0.08;

//     const onMove = (e: PointerEvent) => {
//       const x = (e.clientX / window.innerWidth) * 2 - 1;
//       const y = (e.clientY / window.innerHeight) * 2 - 1;
//       targetX = -x * strength;
//       targetY = -y * strength;
//     };

//     const tick = () => {
//       currentX += (targetX - currentX) * ease;
//       currentY += (targetY - currentY) * ease;
//       el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) scale(1.06)`;
//       raf = requestAnimationFrame(tick);
//     };

//     window.addEventListener("pointermove", onMove, { passive: true });
//     raf = requestAnimationFrame(tick);

//     return () => {
//       window.removeEventListener("pointermove", onMove);
//       cancelAnimationFrame(raf);
//     };
//   }, []);

//   return (
//     <div className="min-h-screen bg-black text-zinc-200 antialiased selection:bg-amber-500/30 selection:text-amber-50">
//       <Starfield />

//       {/* NAV */}
//       <header className="fixed inset-x-0 top-0 z-40">
//         <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
//           <div className="mt-4 rounded-[1.6rem] border border-amber-200/15 bg-zinc-950/45 backdrop-blur-xl shadow-[0_0_44px_-18px_rgba(245,158,11,0.35)]">
//             <div className="relative flex items-center justify-between px-4 py-3">
//               <div className="pointer-events-none absolute inset-0 rounded-[1.6rem] [background:linear-gradient(to_bottom,rgba(251,191,36,0.10),transparent_40%)]" />
//               <div className="pointer-events-none absolute inset-[1px] rounded-[1.55rem] border border-white/5" />

//               <div className="relative flex items-center gap-3">
//                 <Sigil size={26} className="opacity-90" />
//                 <span className="font-semibold tracking-[0.22em] text-zinc-50">J.R.P Television</span>
//               </div>

//               <nav className="relative hidden md:flex items-center gap-8 text-sm">
//                 {nav.map((n) => (
//                   <button
//                     key={n.id}
//                     onClick={() => scrollTo(n.id)}
//                     className="tracking-wide text-zinc-200/85 hover:text-amber-100 transition-colors"
//                   >
//                     {n.label}
//                   </button>
//                 ))}

//                 {/* Google Connect */}
//                 <button
//                   onClick={() => (session ? signOut() : signIn("google"))}
//                   className="rounded-full border border-amber-200/20 bg-black/25 px-5 py-2 text-sm font-semibold tracking-wide text-amber-100/95 hover:bg-white/5"
//                 >
//                   {session ? "Disconnect" : "Connect Google"}
//                 </button>

//                 <a
//                   href="#join"
//                   onClick={(e) => {
//                     e.preventDefault();
//                     scrollTo("join");
//                   }}
//                   className="group relative rounded-full border border-amber-300/35 bg-black/25 px-5 py-2 text-sm font-semibold tracking-wide text-amber-100/95 shadow-[0_0_30px_-14px_rgba(245,158,11,0.75)] hover:border-amber-200/60 hover:text-amber-50"
//                 >
//                   <span className="relative z-10">Initiate</span>
//                   <span className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(circle_at_50%_30%,rgba(245,158,11,0.18),transparent_60%)]" />
//                 </a>
//               </nav>

//               <button className="relative md:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="menu">
//                 <MenuIcon />
//               </button>
//             </div>
//           </div>
//         </div>

//         {menuOpen && (
//           <div className="md:hidden">
//             <div className="mx-auto mt-2 max-w-7xl px-4 sm:px-6 lg:px-8">
//               <div className="rounded-2xl border border-amber-200/12 bg-zinc-950/80 backdrop-blur-xl p-4 shadow-[0_0_36px_-18px_rgba(245,158,11,0.35)]">
//                 <div className="grid gap-2">
//                   {nav.map((n) => (
//                     <button
//                       key={n.id}
//                       onClick={() => scrollTo(n.id)}
//                       className="rounded-xl px-3 py-2 text-left text-sm hover:bg-white/5"
//                     >
//                       {n.label}
//                     </button>
//                   ))}
//                   <button
//                     onClick={() => (session ? signOut() : signIn("google"))}
//                     className="mt-1 rounded-xl border border-amber-200/20 bg-black/25 px-3 py-2 text-left text-sm text-amber-100 hover:bg-white/5"
//                   >
//                     {session ? "Disconnect" : "Connect Google"}
//                   </button>
//                   <button
//                     onClick={() => scrollTo("join")}
//                     className="mt-1 rounded-xl border border-amber-300/25 bg-black/30 px-3 py-2 text-left text-sm text-amber-100 hover:border-amber-200/50"
//                   >
//                     Initiate
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </header>

//       {/* HERO */}
//       <section className="relative isolate flex min-h-[92vh] items-center justify-center overflow-hidden pt-28">
//         <div
//           ref={heroBgRef}
//           className="absolute inset-0 -z-30 bg-center bg-cover will-change-transform"
//           style={{ backgroundImage: "url('/bg-hero.png')" }}
//         />

//         <div className="hero-floor absolute inset-0 -z-20 opacity-55" />
//         <div className="hero-rays pointer-events-none absolute inset-0 -z-10 opacity-65" />
//         <div className="hero-dust pointer-events-none absolute inset-0 -z-10 opacity-35" />

//         <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/18 to-black/70" />
//         <div className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(circle_at_center,transparent_45%,rgba(0,0,0,0.75)_100%)]" />
//         <div className="pointer-events-none absolute inset-0 -z-10 [background:linear-gradient(to_right,rgba(0,0,0,0.65),transparent_18%,transparent_82%,rgba(0,0,0,0.65))]" />

//         <div className="relative z-10 mx-auto w-full max-w-6xl px-4 text-center">
//           <div className="mx-auto w-full max-w-[720px]">
//             <div className="relative rounded-[2.2rem] border border-amber-200/18 bg-black/10 p-7 backdrop-blur-sm shadow-[0_0_60px_-28px_rgba(245,158,11,0.55)]">
//               <div className="pointer-events-none absolute inset-[1px] rounded-[2.15rem] border border-white/5" />
//               <div className="pointer-events-none absolute -inset-8 rounded-[3rem] opacity-50 [background:radial-gradient(circle_at_50%_25%,rgba(245,158,11,0.20),transparent_60%)]" />
//               <div className="pointer-events-none absolute inset-0 rounded-[2.2rem] bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.45),transparent_70%)]" />

//               <div className="relative z-10 mx-auto grid place-items-center">
//                 <Sigil size={152} className="animate-slowspin" />
//               </div>

//               <h1 className="relative z-10 mt-6 text-4xl sm:text-5xl font-semibold tracking-[0.35em] uppercase">
//                 <span
//                   className="relative bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(212,175,55,0.35)]"
//                   style={{ backgroundImage: "linear-gradient(to bottom, #fff6cc 0%, #caa84a 45%, #6e5a1c 100%)" }}
//                 >
//                   J.R.P TELEVISION
//                   <span
//                     aria-hidden
//                     className="pointer-events-none absolute inset-0 blur-md opacity-30 bg-clip-text text-transparent"
//                     style={{ backgroundImage: "linear-gradient(to bottom, #ffe8a3 0%, #d4af37 45%, #6e5a1c 100%)" }}
//                   >
//                     J.R.P TELEVISION
//                   </span>
//                 </span>
//               </h1>

//               <p className="relative z-10 mt-3 text-sm uppercase tracking-[0.28em] text-amber-100/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]">
//                 War Is Over! If You Want It
//               </p>

//               <p className="relative z-10 mx-auto mt-6 max-w-[52ch] text-sm leading-7 text-zinc-200/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
//                 政治、経済、宗教、思想、人類の意識向上と世界平和
//                 <br className="hidden sm:block" />
//                 愛と調和の星である地球と資本・科学が向こう人類の行方は
//               </p>

//               <div className="relative z-10 mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
//                 <a
//                   href="https://www.youtube.com/@jrptelevision"
//                   target="_blank"
//                   rel="noopener noreferrer"
//                   className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-red-500/40 bg-black/25 px-7 py-3 text-sm font-semibold tracking-wide text-red-400 shadow-[0_0_20px_-12px_rgba(255,0,0,0.6)] hover:bg-red-500/10 transition"
//                 >
//                   <span>▶</span>
//                   Watch YouTube
//                 </a>

//                 <button
//                   onClick={fetchYoutube}
//                   className="w-full sm:w-auto rounded-full border border-amber-200/25 bg-black/25 px-7 py-3 text-sm font-semibold tracking-wide text-zinc-100 shadow-[0_0_24px_-16px_rgba(255,255,255,0.25)] hover:bg-white/5 transition"
//                 >
//                   {ytLoading ? "Fetching..." : "YouTubeメタ取得"}
//                 </button>

//                 <Link
//                   href="/history"
//                   className="w-full sm:w-auto rounded-full border border-amber-300/30 bg-gradient-to-r from-amber-500/85 to-yellow-500/75 px-8 py-3 text-sm font-semibold tracking-wide text-black shadow-[0_0_32px_-16px_rgba(245,158,11,0.85)] hover:opacity-95 transition text-center"
//                 >
//                   J.R.P Televisionの歴史
//                 </Link>
//               </div>

//               <p className="relative z-10 mt-5 text-[11px] tracking-wide text-amber-100/50">
//                 * Gold accents are purely visual; replace name/text freely.
//               </p>

//               {/* error/table (HERO内に出したい場合はここに入れてもOK) */}
//               {ytError && (
//                 <div className="relative z-10 mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
//                   {ytError}
//                 </div>
//               )}

//               {ytRows.length > 0 && (
//                 <div className="relative z-10 mt-6 overflow-hidden rounded-2xl border border-amber-200/10 bg-black/20 backdrop-blur-sm">
//                   <div className="overflow-x-auto">
//                     <table className="min-w-full text-left text-sm">
//                       <thead className="bg-white/5 text-zinc-200/80">
//                         <tr>
//                           <th className="px-4 py-3">Title</th>
//                           <th className="px-4 py-3">Views</th>
//                           <th className="px-4 py-3">Likes</th>
//                           <th className="px-4 py-3">Comments</th>
//                           <th className="px-4 py-3">Revenue</th>
//                           <th className="px-4 py-3">RPM</th>
//                           <th className="px-4 py-3">Monetized</th>
//                         </tr>
//                       </thead>
//                       <tbody className="divide-y divide-white/5">
//                         {ytRows.map((r) => (
//                           <tr key={r.videoId} className="hover:bg-white/5">
//                             <td className="px-4 py-3">
//                               <div className="font-medium text-zinc-50">{r.title}</div>
//                               <div className="text-xs text-zinc-400">{r.videoId}</div>
//                             </td>
//                             <td className="px-4 py-3 tabular-nums">{r.views ?? "-"}</td>
//                             <td className="px-4 py-3 tabular-nums">{r.likes ?? "-"}</td>
//                             <td className="px-4 py-3 tabular-nums">{r.comments ?? "-"}</td>
//                             <td className="px-4 py-3 tabular-nums">
//                               {r.estimatedRevenue == null ? "-" : Number(r.estimatedRevenue).toFixed(2)}
//                             </td>
//                             <td className="px-4 py-3 tabular-nums">{r.rpm == null ? "-" : Number(r.rpm).toFixed(2)}</td>
//                             <td className="px-4 py-3 tabular-nums">{r.monetizedPlaybacks ?? "-"}</td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* 下の Section / helpers / data はあなたの既存のままでOK */}
//       {/* ...（ここから下は省略せず、そのまま残して使ってください）... */}

//       <style jsx global>{`
//         .animate-slowspin {
//           animation: slowspin 28s linear infinite;
//           filter: drop-shadow(0 0 18px rgba(245, 158, 11, 0.35));
//         }
//         @keyframes slowspin {
//           from { transform: rotate(0deg); }
//           to { transform: rotate(360deg); }
//         }
//         .hero-rays {
//           background:
//             radial-gradient(circle at 50% 0%, rgba(255, 220, 140, 0.24), transparent 55%),
//             conic-gradient(
//               from 180deg at 50% 0%,
//               rgba(245, 158, 11, 0.2),
//               transparent 12%,
//               rgba(253, 230, 138, 0.16),
//               transparent 28%,
//               rgba(245, 158, 11, 0.14),
//               transparent 45%,
//               rgba(253, 230, 138, 0.12),
//               transparent 65%,
//               rgba(245, 158, 11, 0.1),
//               transparent 85%
//             );
//           filter: blur(0.4px);
//           mix-blend-mode: screen;
//           transform: translateZ(0);
//           animation: raysPulse 9s ease-in-out infinite;
//         }
//         @keyframes raysPulse {
//           0%,100% { opacity: 0.55; }
//           50% { opacity: 0.85; }
//         }
//         .hero-dust {
//           background:
//             radial-gradient(1px 1px at 12% 28%, rgba(255, 255, 255, 0.7) 55%, transparent 56%),
//             radial-gradient(1.2px 1.2px at 72% 22%, rgba(253, 230, 138, 0.65) 55%, transparent 56%),
//             radial-gradient(1px 1px at 44% 58%, rgba(255, 255, 255, 0.55) 55%, transparent 56%),
//             radial-gradient(1.4px 1.4px at 86% 64%, rgba(245, 158, 11, 0.55) 55%, transparent 56%),
//             radial-gradient(1px 1px at 18% 78%, rgba(255, 255, 255, 0.5) 55%, transparent 56%);
//           animation: dustFloat 10s ease-in-out infinite;
//           filter: blur(0.15px);
//         }
//         @keyframes dustFloat {
//           0%,100% { transform: translateY(0px); opacity: 0.28; }
//           50% { transform: translateY(-10px); opacity: 0.45; }
//         }
//         .hero-floor {
//           background:
//             linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.05) 30%, rgba(0, 0, 0, 0.55) 100%),
//             repeating-linear-gradient(
//               90deg,
//               rgba(255, 255, 255, 0.06) 0px,
//               rgba(255, 255, 255, 0.06) 70px,
//               rgba(0, 0, 0, 0) 70px,
//               rgba(0, 0, 0, 0) 140px
//             ),
//             repeating-linear-gradient(
//               0deg,
//               rgba(255, 255, 255, 0.05) 0px,
//               rgba(255, 255, 255, 0.05) 70px,
//               rgba(0, 0, 0, 0) 70px,
//               rgba(0, 0, 0, 0) 140px
//             );
//           transform-origin: 50% 85%;
//           transform: perspective(900px) rotateX(58deg) translateY(28%);
//           mask-image: linear-gradient(to top, rgba(0, 0, 0, 0.95), transparent 55%);
//         }
//       `}</style>
//     </div>
//   );
// }

// /* ====== VISUAL ====== */
// function Starfield() {
//   return (
//     <div className="pointer-events-none fixed inset-0 -z-40">
//       <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(255,255,255,0.08),transparent_40%),radial-gradient(circle_at_12%_12%,rgba(245,158,11,0.08),transparent_35%),radial-gradient(circle_at_88%_28%,rgba(253,230,138,0.06),transparent_35%)]" />
//       <div className="absolute inset-0 opacity-35 [background:radial-gradient(2px_2px_at_20%_30%,#fff_60%,transparent_61%),radial-gradient(1px_1px_at_80%_20%,#fff_70%,transparent_71%),radial-gradient(1.5px_1.5px_at_60%_70%,#fff_65%,transparent_66%),radial-gradient(1px_1px_at_35%_80%,#fff_70%,transparent_71%)] animate-[pulse_10s_ease-in-out_infinite]" />
//     </div>
//   );
// }
// function Sigil(props: { size?: number; className?: string }) {
//   const { size = 64, className = "" } = props;
//   return (
//     <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
//       <defs>
//         <radialGradient id="g1" cx="50%" cy="50%" r="50%">
//           <stop offset="0%" stopColor="#fff" stopOpacity=".95" />
//           <stop offset="55%" stopColor="#f59e0b" stopOpacity=".55" />
//           <stop offset="100%" stopColor="#fde68a" stopOpacity=".22" />
//         </radialGradient>
//       </defs>
//       <circle cx="50" cy="50" r="44" fill="none" stroke="url(#g1)" strokeWidth="1.2" />
//       <Polygon n={5} r={28.5} />
//       <Polygon n={6} r={20.5} rotate={15} />
//       <line x1="50" y1="8" x2="50" y2="92" stroke="#f59e0b" strokeOpacity=".45" strokeWidth="0.6" />
//       <line x1="8" y1="50" x2="92" y2="50" stroke="#fde68a" strokeOpacity=".35" strokeWidth="0.6" />
//       <circle cx="50" cy="50" r="2" fill="#fff" />
//     </svg>
//   );
// }
// function Polygon(props: { n?: number; r?: number; cx?: number; cy?: number; rotate?: number }) {
//   const { n = 6, r = 30, cx = 50, cy = 50, rotate = 0 } = props;
//   const pts = Array.from({ length: n }, (_, i) => {
//     const a = (i / n) * Math.PI * 2 + (rotate * Math.PI) / 180;
//     const x = (cx + r * Math.cos(a)).toFixed(3);
//     const y = (cy + r * Math.sin(a)).toFixed(3);
//     return `${x},${y}`;
//   }).join(" ");
//   return <polygon points={pts} fill="none" stroke="#fff" opacity=".7" strokeWidth="0.6" />;
// }
// function MenuIcon() {
//   return (
//     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6 text-zinc-200">
//       <path
//         fillRule="evenodd"
//         d="M3.75 5.25a.75.75 0 0 1 .75-.75h15a.75.75 0 0 1 0 1.5h-15a.75.75 0 0 1-.75-.75Zm0 6a.75.75 0 0 1 .75-.75h15a.75.75 0 0 1 0 1.5h-15a.75.75 0 0 1-.75-.75Zm0 6a.75.75 0 0 1 .75-.75h15a.75.75 0 0 1 0 1.5h-15a.75.75 0 0 1-.75-.75Z"
//         clipRule="evenodd"
//       />
//     </svg>
//   );
// }

// "use client";

// import React, { useEffect, useState } from "react";

// type Row = {
//   videoId: string;
//   title: string;
//   publishedAt?: string;
//   views?: number;
//   likes?: number;
//   comments?: number;
//   estimatedRevenue?: number | null;
//   rpm?: number | null;
//   monetizedPlaybacks?: number | null;
// };

// export default function RevenueTable() {
//   const [rows, setRows] = useState<Row[]>([]);
//   const [err, setErr] = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     (async () => {
//       try {
//         setLoading(true);
//         setErr(null);

//         const res = await fetch("/api/youtube/revenu", { cache: "no-store" });
//         const text = await res.text(); // ← 空でも落ちない
//         const data = text ? JSON.parse(text) : null;

//         if (!res.ok) {
//           setErr(`API Error ${res.status}: ${JSON.stringify(data)}`);
//           setRows([]);
//           return;
//         }

//         const nextRows = Array.isArray(data?.rows) ? (data.rows as Row[]) : [];
//         setRows(nextRows);
//       } catch (e: any) {
//         setErr(e?.message ?? String(e));
//         setRows([]);
//       } finally {
//         setLoading(false);
//       }
//     })();
//   }, []);

//   if (loading) return <div className="p-4">Loading...</div>;
//   if (err) return <pre className="p-4 whitespace-pre-wrap text-red-400">{err}</pre>;
//   if (!rows.length) return <div className="p-4">データがありません</div>;

//   return (
//     <div className="p-4">
//       <div className="mb-3 text-sm opacity-80">件数: {rows.length}</div>

//       <div className="overflow-x-auto rounded-xl border border-white/10">
//         <table className="min-w-[900px] w-full text-sm">
//           <thead className="bg-white/5">
//             <tr className="text-left">
//               <th className="p-3">Title</th>
//               <th className="p-3">Published</th>
//               <th className="p-3">Views</th>
//               <th className="p-3">Likes</th>
//               <th className="p-3">Comments</th>
//               <th className="p-3">Est. Revenue</th>
//               <th className="p-3">RPM</th>
//               <th className="p-3">Monetized</th>
//             </tr>
//           </thead>
//           <tbody>
//             {rows.map((r) => (
//               <tr key={r.videoId} className="border-t border-white/10">
//                 <td className="p-3">
//                   <a
//                     className="underline underline-offset-2"
//                     href={`https://www.youtube.com/watch?v=${r.videoId}`}
//                     target="_blank"
//                     rel="noreferrer"
//                   >
//                     {r.title}
//                   </a>
//                 </td>
//                 <td className="p-3">{r.publishedAt ? new Date(r.publishedAt).toLocaleString() : "-"}</td>
//                 <td className="p-3">{r.views ?? "-"}</td>
//                 <td className="p-3">{r.likes ?? "-"}</td>
//                 <td className="p-3">{r.comments ?? "-"}</td>
//                 <td className="p-3">{r.estimatedRevenue ?? "N/A"}</td>
//                 <td className="p-3">{r.rpm ?? "N/A"}</td>
//                 <td className="p-3">{r.monetizedPlaybacks ?? "N/A"}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       <div className="mt-3 text-xs opacity-70">
//         ※ estimatedRevenue / rpm / monetizedPlaybacks が全部 null なのは、権限不足 or 収益データ無しの状態です（表示自体は正常）
//       </div>
//     </div>
//   );
// }

// "use client";

// import React, { useEffect, useMemo, useState } from "react";

// type Row = {
//   videoId: string;
//   title: string;
//   // ※ API側で description を返しているならここも追加（返してないなら無視される）
//   description?: string;
//   publishedAt?: string;
//   views?: number;
//   likes?: number;
//   comments?: number;
//   estimatedRevenue?: number | null;
//   rpm?: number | null;
//   monetizedPlaybacks?: number | null;
// };

// function ymd(d: Date) {
//   return d.toISOString().slice(0, 10);
// }

// function money(v: any) {
//   if (v == null) return "N/A";
//   const n = Number(v);
//   if (Number.isNaN(n)) return "N/A";
//   return n.toFixed(2);
// }

// export default function RevenueTable() {
//   const [rows, setRows] = useState<Row[]>([]);
//   const [err, setErr] = useState<string | null>(null);
//   const [loading, setLoading] = useState(true);

//   // ✅ Filters（追加）
//   const [q, setQ] = useState(""); // title/description keyword
//   const [from, setFrom] = useState(""); // published date from (YYYY-MM-DD)
//   const [to, setTo] = useState(""); // published date to
//   const [revFrom, setRevFrom] = useState(() => ymd(new Date(Date.now() - 28 * 24 * 60 * 60 * 1000)));
//   const [revTo, setRevTo] = useState(() => ymd(new Date()));

//   // ✅ Client-side helpers（追加）
//   const [sortKey, setSortKey] = useState<
//     "publishedAt" | "views" | "likes" | "comments" | "estimatedRevenue" | "rpm" | "monetizedPlaybacks"
//   >("publishedAt");
//   const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");
//   const [limit, setLimit] = useState(500);

//   const qs = useMemo(() => {
//     const p = new URLSearchParams();
//     if (q.trim()) p.set("q", q.trim());
//     if (from) p.set("from", from);
//     if (to) p.set("to", to);
//     // revenue期間（API側が対応してる前提）
//     if (revFrom) p.set("revFrom", revFrom);
//     if (revTo) p.set("revTo", revTo);
//     // 任意：limitをAPI側で対応してるなら使える（未対応でも問題なし）
//     p.set("limit", String(limit));
//     return p.toString();
//   }, [q, from, to, revFrom, revTo, limit]);

//   const fetchData = async () => {
//     try {
//       setLoading(true);
//       setErr(null);

//       const res = await fetch(`/api/youtube/revenu?${qs}`, { cache: "no-store" });
//       const text = await res.text(); // ← 空でも落ちない
//       const data = text ? JSON.parse(text) : null;

//       if (!res.ok) {
//         setErr(`API Error ${res.status}: ${JSON.stringify(data)}`);
//         setRows([]);
//         return;
//       }

//       const nextRows = Array.isArray(data?.rows) ? (data.rows as Row[]) : [];
//       setRows(nextRows);
//     } catch (e: any) {
//       setErr(e?.message ?? String(e));
//       setRows([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 初回ロード
//   useEffect(() => {
//     fetchData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   // ✅ ソート（追加）
//   const viewRows = useMemo(() => {
//     const copy = [...rows];

//     const getNum = (r: Row, k: typeof sortKey) => {
//       const v = (r as any)[k];
//       if (v == null) return Number.NEGATIVE_INFINITY;
//       const n = Number(v);
//       return Number.isNaN(n) ? Number.NEGATIVE_INFINITY : n;
//     };

//     copy.sort((a, b) => {
//       let cmp = 0;

//       if (sortKey === "publishedAt") {
//         const ad = a.publishedAt ? new Date(a.publishedAt).getTime() : -Infinity;
//         const bd = b.publishedAt ? new Date(b.publishedAt).getTime() : -Infinity;
//         cmp = ad - bd;
//       } else {
//         cmp = getNum(a, sortKey) - getNum(b, sortKey);
//       }

//       return sortDir === "asc" ? cmp : -cmp;
//     });

//     return copy.slice(0, Math.max(1, Math.min(limit, copy.length || 1)));
//   }, [rows, sortKey, sortDir, limit]);

//   const totalRevenue = useMemo(() => {
//     return rows.reduce((sum, r) => {
//       const v = r.estimatedRevenue;
//       const n = v == null ? 0 : Number(v);
//       return sum + (Number.isFinite(n) ? n : 0);
//     }, 0);
//   }, [rows]);

//   if (loading) return <div className="p-4">Loading...</div>;
//   if (err) return <pre className="p-4 whitespace-pre-wrap text-red-400">{err}</pre>;
//   if (!rows.length)
//     return (
//       <div className="p-4">
//         <div className="mb-3 text-sm opacity-80">データがありません</div>
//         <button
//           onClick={fetchData}
//           className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
//         >
//           再取得
//         </button>
//       </div>
//     );

//   return (
//     <div className="p-4">
//       {/* ✅ Filter UI（追加） */}
//       <div className="mb-4 rounded-xl border border-white/10 bg-black/20 p-4">
//         <div className="grid gap-3 md:grid-cols-6">
//           <div className="md:col-span-2">
//             <div className="mb-1 text-xs opacity-70">キーワード（Title / Description）</div>
//             <input
//               value={q}
//               onChange={(e) => setQ(e.target.value)}
//               placeholder="例：政治 / 経済 / 平和"
//               className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-white/25"
//             />
//           </div>

//           <div>
//             <div className="mb-1 text-xs opacity-70">公開日 from</div>
//             <input
//               type="date"
//               value={from}
//               onChange={(e) => setFrom(e.target.value)}
//               className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-white/25"
//             />
//           </div>

//           <div>
//             <div className="mb-1 text-xs opacity-70">公開日 to</div>
//             <input
//               type="date"
//               value={to}
//               onChange={(e) => setTo(e.target.value)}
//               className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-white/25"
//             />
//           </div>

//           <div>
//             <div className="mb-1 text-xs opacity-70">Revenue from</div>
//             <input
//               type="date"
//               value={revFrom}
//               onChange={(e) => setRevFrom(e.target.value)}
//               className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-white/25"
//             />
//           </div>

//           <div>
//             <div className="mb-1 text-xs opacity-70">Revenue to</div>
//             <input
//               type="date"
//               value={revTo}
//               onChange={(e) => setRevTo(e.target.value)}
//               className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-white/25"
//             />
//           </div>
//         </div>

//         <div className="mt-3 grid gap-3 md:grid-cols-6">
//           <div className="md:col-span-2">
//             <div className="mb-1 text-xs opacity-70">並び替え</div>
//             <div className="flex gap-2">
//               <select
//                 value={sortKey}
//                 onChange={(e) => setSortKey(e.target.value as any)}
//                 className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-white/25"
//               >
//                 <option value="publishedAt">Published</option>
//                 <option value="views">Views</option>
//                 <option value="likes">Likes</option>
//                 <option value="comments">Comments</option>
//                 <option value="estimatedRevenue">Revenue</option>
//                 <option value="rpm">RPM</option>
//                 <option value="monetizedPlaybacks">Monetized</option>
//               </select>

//               <button
//                 onClick={() => setSortDir((d) => (d === "desc" ? "asc" : "desc"))}
//                 className="whitespace-nowrap rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
//               >
//                 {sortDir === "desc" ? "↓" : "↑"}
//               </button>
//             </div>
//           </div>

//           <div>
//             <div className="mb-1 text-xs opacity-70">表示上限</div>
//             <select
//               value={limit}
//               onChange={(e) => setLimit(Number(e.target.value))}
//               className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-white/25"
//             >
//               <option value={50}>50</option>
//               <option value={100}>100</option>
//               <option value={200}>200</option>
//               <option value={500}>500</option>
//             </select>
//           </div>

//           <div className="md:col-span-3 flex items-end gap-2">
//             <button
//               onClick={fetchData}
//               className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
//             >
//               検索 / 再取得
//             </button>
//             <button
//               onClick={() => {
//                 setQ("");
//                 setFrom("");
//                 setTo("");
//                 setRevFrom(ymd(new Date(Date.now() - 28 * 24 * 60 * 60 * 1000)));
//                 setRevTo(ymd(new Date()));
//               }}
//               className="rounded-lg border border-white/10 bg-black/30 px-4 py-2 text-sm hover:bg-white/5"
//             >
//               リセット
//             </button>

//             <div className="ml-auto text-xs opacity-70">
//               件数: <span className="opacity-100">{rows.length}</span> / 合計Revenue(表示分ではなく全件):{" "}
//               <span className="opacity-100">{totalRevenue.toFixed(2)}</span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* table */}
//       <div className="mb-3 text-sm opacity-80">表示: {viewRows.length} 件 / 全件: {rows.length} 件</div>

//       <div className="overflow-x-auto rounded-xl border border-white/10">
//         <table className="min-w-[1000px] w-full text-sm">
//           <thead className="bg-white/5">
//             <tr className="text-left">
//               <th className="p-3">Title</th>
//               <th className="p-3">Published</th>
//               <th className="p-3">Views</th>
//               <th className="p-3">Likes</th>
//               <th className="p-3">Comments</th>
//               <th className="p-3">Est. Revenue</th>
//               <th className="p-3">RPM</th>
//               <th className="p-3">Monetized</th>
//             </tr>
//           </thead>
//           <tbody>
//             {viewRows.map((r) => (
//               <tr key={r.videoId} className="border-t border-white/10">
//                 <td className="p-3">
//                   <a
//                     className="underline underline-offset-2"
//                     href={`https://www.youtube.com/watch?v=${r.videoId}`}
//                     target="_blank"
//                     rel="noreferrer"
//                   >
//                     {r.title}
//                   </a>
//                   {r.description && (
//                     <div className="mt-1 text-xs opacity-70 line-clamp-2 max-w-[90ch]">
//                       {r.description}
//                     </div>
//                   )}
//                   <div className="mt-1 text-[11px] opacity-60">{r.videoId}</div>
//                 </td>
//                 <td className="p-3">{r.publishedAt ? new Date(r.publishedAt).toLocaleString() : "-"}</td>
//                 <td className="p-3">{r.views ?? "-"}</td>
//                 <td className="p-3">{r.likes ?? "-"}</td>
//                 <td className="p-3">{r.comments ?? "-"}</td>
//                 <td className="p-3">{money(r.estimatedRevenue)}</td>
//                 <td className="p-3">{money(r.rpm)}</td>
//                 <td className="p-3">{r.monetizedPlaybacks ?? "N/A"}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       <div className="mt-3 text-xs opacity-70">
//         ※ estimatedRevenue / rpm / monetizedPlaybacks が全部 null なのは、権限不足 or 収益データ無しの状態です（表示自体は正常）
//       </div>
//     </div>
//   );
// }

"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";

type Row = {
  videoId: string;
  title: string;
  publishedAt?: string;
  views?: number;
  likes?: number;
  comments?: number;
  estimatedRevenue?: number | null;
  rpm?: number | null;
  monetizedPlaybacks?: number | null;
};

export default function Dashboard() {
  const [q, setQ] = useState("");
  const [inDesc, setInDesc] = useState(true);
  const [start, setStart] = useState(""); // YYYY-MM-DD
  const [end, setEnd] = useState(""); // YYYY-MM-DD
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

 const url = useMemo(() => {
  const sp = new URLSearchParams();
  if (q.trim()) sp.set("q", q.trim());
  if (start) sp.set("from", start); // ✅ from
  if (end) sp.set("to", end);       // ✅ to
  sp.set("inDesc", inDesc ? "1" : "0");
  return `/api/youtube/videos?${sp.toString()}`; // ✅ 正しいAPIパス
}, [q, start, end, inDesc]);
  const fetchRows = useCallback(async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await fetch(url);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.message || json?.error || "FETCH_FAILED");
      setRows(Array.isArray(json?.rows) ? json.rows : []);
    } catch (e: unknown) {
      setErr(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    fetchRows();
  }, [fetchRows]);

  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 20, fontWeight: 700 }}>YouTube Dashboard</h1>

      <div style={{ display: "grid", gap: 10, marginTop: 12, maxWidth: 760 }}>
        <div style={{ display: "grid", gap: 6 }}>
          <label>タイトル/説明文 検索</label>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="例：レビュー / Sunstar / 仕訳 など"
            style={{ padding: 10, border: "1px solid #ccc", borderRadius: 10 }}
          />
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="checkbox"
              checked={inDesc}
              onChange={(e) => setInDesc(e.target.checked)}
            />
            説明文も検索に含める
          </label>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <div style={{ display: "grid", gap: 6 }}>
            <label>開始日</label>
            <input
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 10 }}
            />
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            <label>終了日</label>
            <input
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              style={{ padding: 10, border: "1px solid #ccc", borderRadius: 10 }}
            />
          </div>

          <button
            onClick={fetchRows}
            style={{
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid #ccc",
              height: 42,
              alignSelf: "end",
            }}
          >
            再読み込み
          </button>
        </div>

        {err && <div style={{ color: "crimson" }}>Error: {err}</div>}
        {loading && <div>loading...</div>}

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 6 }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>
                  Title
                </th>
                <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>
                  Published
                </th>
                <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>
                  Views
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.videoId}>
                  <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>{r.title}</td>
                  <td style={{ borderBottom: "1px solid #eee", padding: 8 }}>
                    {r.publishedAt ? new Date(r.publishedAt).toLocaleString() : ""}
                  </td>
                  <td style={{ borderBottom: "1px solid #eee", padding: 8, textAlign: "right" }}>
                    {r.views ?? ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ fontSize: 12, opacity: 0.7 }}>
          ※ この画面は API の返却結果をクエリで絞り込み表示します（今は最新25件ベース）
        </div>
      </div>
    </div>
  );
}