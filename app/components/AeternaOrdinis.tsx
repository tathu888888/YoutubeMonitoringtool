"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { signIn, signOut, useSession } from "next-auth/react";

export default function AeternaOrdinis() {
  const [menuOpen, setMenuOpen] = useState(false);

  // ✅ Join も含める（スクロール先を全部作る）
  const nav = useMemo(
    () =>
      [
        { id: "credo", label: "J.R.P Televisionとは" },
        { id: "sigils", label: "Channel" },
        { id: "tenets", label: "思想" },
        { id: "oracles", label: "Oracles" },
        { id: "join", label: "お問い合わせ" },
      ] as const,
    []
  );

  const { data: session } = useSession();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    setMenuOpen(false);
  };

  const heroBgRef = useRef<HTMLDivElement | null>(null);

  const [ytLoading, setYtLoading] = useState(false);
  const [ytError, setYtError] = useState<string | null>(null);
  const [ytRows, setYtRows] = useState<any[]>([]);

  const fetchYoutube = async () => {
    setYtLoading(true);
    setYtError(null);
    try {
      const res = await fetch("/api/youtube/videos");
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        if (res.status === 401) throw new Error("YouTube連携するためにログインが必要です（Google認証）。");
        throw new Error(j?.error ?? "取得に失敗しました");
      }
      const data = await res.json();
      setYtRows(data.rows ?? []);
    } catch (e: any) {
      setYtError(e?.message ?? "エラー");
    } finally {
      setYtLoading(false);
    }
  };

  useEffect(() => {
    const el = heroBgRef.current;
    if (!el) return;

    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const strength = 14; // 揺れ幅(px) 10〜20が目安
    const ease = 0.08; // 追従の滑らかさ

    const onMove = (e: PointerEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1; // -1..1
      const y = (e.clientY / window.innerHeight) * 2 - 1; // -1..1
      targetX = -x * strength;
      targetY = -y * strength;
    };

    const tick = () => {
      currentX += (targetX - currentX) * ease;
      currentY += (targetY - currentY) * ease;

      // 背景をほんの少し拡大して“端が見える”のを防ぐ
      el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) scale(1.06)`;

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="min-h-screen bg-black text-zinc-200 antialiased selection:bg-amber-500/30 selection:text-amber-50">
      <Starfield />

      {/* NAV */}
      <header className="fixed inset-x-0 top-0 z-40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mt-4 rounded-[1.6rem] border border-amber-200/15 bg-zinc-950/45 backdrop-blur-xl shadow-[0_0_44px_-18px_rgba(245,158,11,0.35)]">
            <div className="relative flex items-center justify-between px-4 py-3">
              <div className="pointer-events-none absolute inset-0 rounded-[1.6rem] [background:linear-gradient(to_bottom,rgba(251,191,36,0.10),transparent_40%)]" />
              <div className="pointer-events-none absolute inset-[1px] rounded-[1.55rem] border border-white/5" />

              <div className="relative flex items-center gap-3">
                <Sigil size={26} className="opacity-90" />
                <span className="font-semibold tracking-[0.22em] text-zinc-50">J.R.P Television</span>
              </div>

              <nav className="relative hidden md:flex items-center gap-8 text-sm">
                {nav.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => scrollTo(n.id)}
                    className="tracking-wide text-zinc-200/85 hover:text-amber-100 transition-colors"
                  >
                    {n.label}
                  </button>
                ))}

                <a
                  href="#join"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("join");
                  }}
                  className="group relative rounded-full border border-amber-300/35 bg-black/25 px-5 py-2 text-sm font-semibold tracking-wide text-amber-100/95 shadow-[0_0_30px_-14px_rgba(245,158,11,0.75)] hover:border-amber-200/60 hover:text-amber-50"
                >
                  <span className="relative z-10">Initiate</span>
                  <span className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(circle_at_50%_30%,rgba(245,158,11,0.18),transparent_60%)]" />
                </a>
              </nav>

              <button className="relative md:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="menu">
                <MenuIcon />
              </button>
            </div>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden">
            <div className="mx-auto mt-2 max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="rounded-2xl border border-amber-200/12 bg-zinc-950/80 backdrop-blur-xl p-4 shadow-[0_0_36px_-18px_rgba(245,158,11,0.35)]">
                <div className="grid gap-2">
                  {nav.map((n) => (
                    <button
                      key={n.id}
                      onClick={() => scrollTo(n.id)}
                      className="rounded-xl px-3 py-2 text-left text-sm hover:bg-white/5"
                    >
                      {n.label}
                    </button>
                  ))}

                  <button
                    onClick={() => scrollTo("join")}
                    className="mt-1 rounded-xl border border-amber-300/25 bg-black/30 px-3 py-2 text-left text-sm text-amber-100 hover:border-amber-200/50"
                  >
                    Initiate
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      {ytError && (
        <div className="relative z-10 mt-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {ytError}
        </div>
      )}

      {ytRows.length > 0 && (
        <div className="relative z-10 mt-6 overflow-hidden rounded-2xl border border-amber-200/10 bg-black/20 backdrop-blur-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-white/5 text-zinc-200/80">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Likes</th>
                  <th className="px-4 py-3">Comments</th>
                  <th className="px-4 py-3">Revenue</th>
                  <th className="px-4 py-3">RPM</th>
                  <th className="px-4 py-3">Monetized</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {ytRows.map((r) => (
                  <tr key={r.videoId} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-50">{r.title}</div>
                      <div className="text-xs text-zinc-400">{r.videoId}</div>
                    </td>
                    <td className="px-4 py-3 tabular-nums">{r.views ?? "-"}</td>
                    <td className="px-4 py-3 tabular-nums">{r.likes ?? "-"}</td>
                    <td className="px-4 py-3 tabular-nums">{r.comments ?? "-"}</td>
                    <td className="px-4 py-3 tabular-nums">
                      {r.estimatedRevenue == null ? "-" : Number(r.estimatedRevenue).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{r.rpm == null ? "-" : Number(r.rpm).toFixed(2)}</td>
                    <td className="px-4 py-3 tabular-nums">{r.monetizedPlaybacks ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <section className="relative isolate flex min-h-[92vh] items-center justify-center overflow-hidden pt-28">
        <div
          ref={heroBgRef}
          className="absolute inset-0 -z-30 bg-center bg-cover will-change-transform"
          style={{ backgroundImage: "url('/bg-hero.png')" }}
        />
        <div className="hero-floor absolute inset-0 -z-20 opacity-55" />
        <div className="hero-rays pointer-events-none absolute inset-0 -z-10 opacity-65" />
        <div className="hero-dust pointer-events-none absolute inset-0 -z-10 opacity-35" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/18 to-black/70" />
        <div className="pointer-events-none absolute inset-0 -z-10 [background:radial-gradient(circle_at_center,transparent_45%,rgba(0,0,0,0.75)_100%)]" />
        <div className="pointer-events-none absolute inset-0 -z-10 [background:linear-gradient(to_right,rgba(0,0,0,0.65),transparent_18%,transparent_82%,rgba(0,0,0,0.65))]" />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 text-center">
          <div className="mx-auto w-full max-w-[720px]">
            <div className="relative rounded-[2.2rem] border border-amber-200/18 bg-black/10 p-7 backdrop-blur-sm shadow-[0_0_60px_-28px_rgba(245,158,11,0.55)]">
              {/* inner stroke */}
              <div className="pointer-events-none absolute inset-[1px] rounded-[2.15rem] border border-white/5" />
              {/* subtle gold bloom */}
              <div className="pointer-events-none absolute -inset-8 rounded-[3rem] opacity-50 [background:radial-gradient(circle_at_50%_25%,rgba(245,158,11,0.20),transparent_60%)]" />
              {/* 🔥 読みやすさ用の中央シャドウレイヤー */}
              <div className="pointer-events-none absolute inset-0 rounded-[2.2rem] bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.45),transparent_70%)]" />

              <div className="relative z-10 mx-auto grid place-items-center">
                <Sigil size={152} className="animate-slowspin" />
              </div>

              <h1 className="relative z-10 mt-6 text-4xl sm:text-5xl font-semibold tracking-[0.35em] uppercase">
                <span
                  className="relative bg-clip-text text-transparent drop-shadow-[0_0_12px_rgba(212,175,55,0.35)]"
                  style={{
                    backgroundImage: "linear-gradient(to bottom, #fff6cc 0%, #caa84a 45%, #6e5a1c 100%)",
                  }}
                >
                  J.R.P TELEVISION
                  {/* subtle neon glow duplicate */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 blur-md opacity-30 bg-clip-text text-transparent"
                    style={{
                      backgroundImage: "linear-gradient(to bottom, #ffe8a3 0%, #d4af37 45%, #6e5a1c 100%)",
                    }}
                  >
                    J.R.P TELEVISION
                  </span>
                </span>
              </h1>

              <p className="relative z-10 mt-3 text-sm uppercase tracking-[0.28em] text-amber-100/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.7)]">
                War Is Over! If You Want It
              </p>

              <p className="relative z-10 mx-auto mt-6 max-w-[52ch] text-sm leading-7 text-zinc-200/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
                政治、経済、宗教、思想、人類の意識向上と世界平和 <br className="hidden sm:block" />
                愛と調和の星である地球と資本・科学が向こう人類の行方は
              </p>

              <div className="relative z-10 mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href="https://www.youtube.com/@jrptelevision"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-red-500/40 bg-black/25 px-7 py-3 text-sm font-semibold tracking-wide text-red-400 shadow-[0_0_20px_-12px_rgba(255,0,0,0.6)] hover:bg-red-500/10 transition"
                >
                  <span>▶</span> Watch YouTube
                </a>

         

                <Link
                  href="/history"
                  className="w-full sm:w-auto rounded-full border border-amber-300/30 bg-gradient-to-r from-amber-500/85 to-yellow-500/75 px-8 py-3 text-sm font-semibold tracking-wide text-black shadow-[0_0_32px_-16px_rgba(245,158,11,0.85)] hover:opacity-95 transition text-center"
                >
                  J.R.P Televisionの歴史
                </Link>



<Link
  href="/youtube"
  className="w-full sm:w-auto rounded-full border border-amber-200/25 bg-black/25 px-7 py-3 text-sm font-semibold tracking-wide text-zinc-100 hover:bg-white/5 transition text-center"
>
  YouTube ダッシュボード
</Link>

              </div>

              <p className="relative z-10 mt-5 text-[11px] tracking-wide text-amber-100/50">
                * Gold accents are purely visual; replace name/text freely.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Scroll Sections ===== */}
      <Section id="credo" title="Credo — 綱領" kicker="ARCANA" desc="精神を中核に据えた新しい国制の宣言">
        <div className="prose prose-invert max-w-none">
          <p>
            絶対的貧困は後退しても、搾取の構造は加速し、敗者の尊厳は剥がれる。娯楽に満たされながら魂は渇き、
            宇宙の本質から逸れた文明は必ず崩れる。
          </p>
          <blockquote>
            霊主体従——精神が道を正し、制度がそれに従う。トップの交代ではなく、民の意識の反転が世界を変える。
          </blockquote>
          <ul>
            <li>嫉妬・憎しみ・自己愛・利己心・奪い合いの連鎖を断つ。</li>
            <li>善い競争と共助を同時に成立させる市場設計。</li>
            <li>縄文・原住民の叡智を現代の都市計画・教育・外交へ。</li>
            <li>魂の尊厳を基準に、物質以上の価値を見出す。</li>
          </ul>
        </div>
      </Section>

      <Section id="sigils" title="Sigils — 徽章" kicker="SYMBOLICA" desc="理念を可視化する聖幾何学の紋章">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sigilCards.map((c) => (
            <GlassCard key={c.t} title={c.t} subtitle={c.s}>
              <div className="grid place-items-center py-6">
                <Sigil size={84} className="opacity-90" />
              </div>
            </GlassCard>
          ))}
        </div>
      </Section>

      <Section id="tenets" title="Tenets — 七つの柱" kicker="DOCTRINA" desc="制度と現場の両輪で実装する原理">
        <ol className="grid gap-6 sm:grid-cols-2">
          {tenets.map((t, i) => (
            <li key={i}>
              <GlassCard title={`${i + 1}. ${t.title}`}>
                <p className="text-zinc-300/90 leading-relaxed">{t.body}</p>
              </GlassCard>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="oracles" title="Oracles — 予言的年表" kicker="CHRONICA" desc="過去の教訓と未来の設計を結ぶ">
        <div className="relative pl-6">
          <div className="absolute left-2 top-0 h-full w-px bg-gradient-to-b from-amber-400/50 via-zinc-700/50 to-yellow-600/40" />
          <ul className="space-y-8">
            {timeline.map((e, i) => (
              <li key={i} className="relative">
                <div className="absolute -left-[6px] top-1 grid h-3.5 w-3.5 place-items-center rounded-full bg-zinc-950 ring-2 ring-amber-300/60">
                  <div className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                </div>
                <div className="rounded-2xl border border-amber-200/10 bg-white/5 p-5 backdrop-blur-md">
                  <div className="text-xs uppercase tracking-[0.2em] text-amber-100/80">{e.kicker}</div>
                  <div className="mt-1 text-lg font-semibold text-zinc-50">{e.title}</div>
                  <p className="mt-2 text-sm text-zinc-300/90">{e.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

   <Section
  id="join"
  title="INITIATION — 参加儀礼"
  kicker="RITUS"
  desc="一人の意識の転回が、社会全体の相転移を起こす"
>
  <form
    onSubmit={async (e) => {
      e.preventDefault();
      const d = new FormData(e.currentTarget);

      const payload = {
        name: String(d.get("name") ?? ""),
        email: String(d.get("email") ?? ""),
        message: String(d.get("msg") ?? ""), // ← APIは message を期待
        website: String(d.get("website") ?? ""), // ← honeypot
      };

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const json = await res.json().catch(() => ({}));

        if (res.ok && json.ok) {
          alert(`Initiated: ${payload.name} — メールを確認してください。`);
          e.currentTarget.reset();
        } else {
          alert(json?.error ?? "送信に失敗しました。");
        }
      } catch {
        alert("通信エラーが発生しました。ネットワークを確認してください。");
      }
    }}
    className="mx-auto max-w-xl"
  >
    <div className="grid gap-4">
      <input
        name="name"
        required
        placeholder="Name"
        className="rounded-xl border border-amber-200/10 bg-white/5 px-4 py-3 outline-none backdrop-blur-md focus:ring-2 focus:ring-amber-400/60"
      />
      <input
        type="email"
        name="email"
        required
        placeholder="Email"
        className="rounded-xl border border-amber-200/10 bg-white/5 px-4 py-3 outline-none backdrop-blur-md focus:ring-2 focus:ring-amber-400/60"
      />
      <textarea
        name="msg"
        rows={4}
        required
        placeholder="Why do you seek the Order?"
        className="rounded-xl border border-amber-200/10 bg-white/5 px-4 py-3 outline-none backdrop-blur-md focus:ring-2 focus:ring-amber-400/60"
      />

      {/* honeypot: bot対策（人間には見せない） */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <button className="rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 px-6 py-3 text-sm font-semibold text-black shadow-[0_0_34px_-12px_rgba(245,158,11,0.85)] hover:opacity-90">
        Enter the Circle
      </button>
    </div>
  </form>
</Section>

      <footer className="mt-24 border-t border-amber-200/10 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-center gap-3">
              <Sigil size={22} />
              <span className="text-sm text-zinc-500">© {new Date().getFullYear()} J.R.P Television</span>
            </div>

            <div className="flex items-center gap-6 text-sm">
              <a
                href="#credo"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("credo");
                }}
                className="text-zinc-500 hover:text-amber-100"
              >
                Credo
              </a>

              <a
                href="#tenets"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("tenets");
                }}
                className="text-zinc-500 hover:text-amber-100"
              >
                Tenets
              </a>

              <a
                href="#join"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("join");
                }}
                className="text-zinc-500 hover:text-amber-100"
              >
                Join
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Global CSS helpers */}
      <style jsx global>{`
        .animate-slowspin {
          animation: slowspin 28s linear infinite;
          filter: drop-shadow(0 0 18px rgba(245, 158, 11, 0.35));
        }
        @keyframes slowspin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .hero-rays {
          background: radial-gradient(circle at 50% 0%, rgba(255, 220, 140, 0.24), transparent 55%),
            conic-gradient(
              from 180deg at 50% 0%,
              rgba(245, 158, 11, 0.2),
              transparent 12%,
              rgba(253, 230, 138, 0.16),
              transparent 28%,
              rgba(245, 158, 11, 0.14),
              transparent 45%,
              rgba(253, 230, 138, 0.12),
              transparent 65%,
              rgba(245, 158, 11, 0.1),
              transparent 85%
            );
          filter: blur(0.4px);
          mix-blend-mode: screen;
          transform: translateZ(0);
          animation: raysPulse 9s ease-in-out infinite;
        }
        @keyframes raysPulse {
          0%,
          100% {
            opacity: 0.55;
          }
          50% {
            opacity: 0.85;
          }
        }

        .hero-dust {
          background: radial-gradient(1px 1px at 12% 28%, rgba(255, 255, 255, 0.7) 55%, transparent 56%),
            radial-gradient(1.2px 1.2px at 72% 22%, rgba(253, 230, 138, 0.65) 55%, transparent 56%),
            radial-gradient(1px 1px at 44% 58%, rgba(255, 255, 255, 0.55) 55%, transparent 56%),
            radial-gradient(1.4px 1.4px at 86% 64%, rgba(245, 158, 11, 0.55) 55%, transparent 56%),
            radial-gradient(1px 1px at 18% 78%, rgba(255, 255, 255, 0.5) 55%, transparent 56%);
          animation: dustFloat 10s ease-in-out infinite;
          filter: blur(0.15px);
        }
        @keyframes dustFloat {
          0%,
          100% {
            transform: translateY(0px);
            opacity: 0.28;
          }
          50% {
            transform: translateY(-10px);
            opacity: 0.45;
          }
        }

        .hero-floor {
          background: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.05) 30%, rgba(0, 0, 0, 0.55) 100%),
            repeating-linear-gradient(
              90deg,
              rgba(255, 255, 255, 0.06) 0px,
              rgba(255, 255, 255, 0.06) 70px,
              rgba(0, 0, 0, 0) 70px,
              rgba(0, 0, 0, 0) 140px
            ),
            repeating-linear-gradient(
              0deg,
              rgba(255, 255, 255, 0.05) 0px,
              rgba(255, 255, 255, 0.05) 70px,
              rgba(0, 0, 0, 0) 70px,
              rgba(0, 0, 0, 0) 140px
            );
          transform-origin: 50% 85%;
          transform: perspective(900px) rotateX(58deg) translateY(28%);
          mask-image: linear-gradient(to top, rgba(0, 0, 0, 0.95), transparent 55%);
        }
      `}</style>
    </div>
  );
}

/* ================= HELPERS ================= */
function Section(props: { id: string; title: string; kicker?: string; desc?: string; children: React.ReactNode }) {
  const { id, title, kicker, desc, children } = props;
  return (
    <section id={id} className="scroll-mt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="max-w-2xl">
          {kicker && <div className="text-[11px] uppercase tracking-[0.35em] text-amber-100/70">{kicker}</div>}
          <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-50">{title}</h2>
          {desc && <p className="mt-3 text-zinc-400">{desc}</p>}
        </div>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function GlassCard(props: { title: string; subtitle?: string; children: React.ReactNode }) {
  const { title, subtitle, children } = props;
  return (
    <div className="group relative rounded-2xl border border-amber-200/10 bg-white/5 p-6 backdrop-blur-md shadow-[0_0_42px_-20px_rgba(245,158,11,0.4)]">
      <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/5 group-hover:ring-amber-300/25" />
      <h3 className="text-zinc-50 font-semibold">{title}</h3>
      {subtitle && <p className="mt-1 text-sm text-zinc-400">{subtitle}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}

/* ====== VISUAL ====== */
function Starfield() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-40">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,rgba(255,255,255,0.08),transparent_40%),radial-gradient(circle_at_12%_12%,rgba(245,158,11,0.08),transparent_35%),radial-gradient(circle_at_88%_28%,rgba(253,230,138,0.06),transparent_35%)]" />
      <div className="absolute inset-0 opacity-35 [background:radial-gradient(2px_2px_at_20%_30%,#fff_60%,transparent_61%),radial-gradient(1px_1px_at_80%_20%,#fff_70%,transparent_71%),radial-gradient(1.5px_1.5px_at_60%_70%,#fff_65%,transparent_66%),radial-gradient(1px_1px_at_35%_80%,#fff_70%,transparent_71%)] animate-[pulse_10s_ease-in-out_infinite]" />
    </div>
  );
}

/* ====== SIGIL (hydration-safe via toFixed) ====== */
function Sigil(props: { size?: number; className?: string }) {
  const { size = 64, className = "" } = props;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={className}>
      <defs>
        <radialGradient id="g1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity=".95" />
          <stop offset="55%" stopColor="#f59e0b" stopOpacity=".55" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity=".22" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="44" fill="none" stroke="url(#g1)" strokeWidth="1.2" />
      <Polygon n={5} r={28.5} />
      <Polygon n={6} r={20.5} rotate={15} />
      <line x1="50" y1="8" x2="50" y2="92" stroke="#f59e0b" strokeOpacity=".45" strokeWidth="0.6" />
      <line x1="8" y1="50" x2="92" y2="50" stroke="#fde68a" strokeOpacity=".35" strokeWidth="0.6" />
      <circle cx="50" cy="50" r="2" fill="#fff" />
    </svg>
  );
}

function Polygon(props: { n?: number; r?: number; cx?: number; cy?: number; rotate?: number }) {
  const { n = 6, r = 30, cx = 50, cy = 50, rotate = 0 } = props;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (rotate * Math.PI) / 180;
    const x = (cx + r * Math.cos(a)).toFixed(3);
    const y = (cy + r * Math.sin(a)).toFixed(3);
    return `${x},${y}`;
  }).join(" ");
  return <polygon points={pts} fill="none" stroke="#fff" opacity=".7" strokeWidth="0.6" />;
}

function MenuIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6 text-zinc-200">
      <path
        fillRule="evenodd"
        d="M3.75 5.25a.75.75 0 0 1 .75-.75h15a.75.75 0 0 1 0 1.5h-15a.75.75 0 0 1-.75-.75Zm0 6a.75.75 0 0 1 .75-.75h15a.75.75 0 0 1 0 1.5h-15a.75.75 0 0 1-.75-.75Zm0 6a.75.75 0 0 1 .75-.75h15a.75.75 0 0 1 0 1.5h-15a.75.75 0 0 1-.75-.75Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

/* ================= DATA ================= */
const sigilCards = [
  { t: "MARS • 競争", s: "力と勇の秩序 — 利益は責任に従う" },
  { t: "VENUS • 調和", s: "美と連帯 — 分配は尊厳に従う" },
  { t: "SOL • 真理", s: "精神の中心 — 制度は精神に従う" },
  { t: "LUNA • 慈悲", s: "弱き者の保護 — 福祉は恥ではない" },
  { t: "MERCURY • 学知", s: "探究と対話 — 無知からの解放" },
  { t: "SATURN • 規律", s: "節度と責務 — 長期の公共善" },
] as const;

const tenets = [
  { title: "貧困の構造を断つ", body: "最低生活の厚み・居住/医療/食の統合セーフティ。債務再出発と公正な再チャレンジ。" },
  { title: "労働の尊厳と分配", body: "労使共同ガバナンス、利益共有、地域係数を見直した最低賃金フロア。" },
  { title: "教育の次元上昇", body: "内省/対話/芸術/自然体験/倫理を核に、生涯学習口座と寺子屋ネット。" },
  { title: "心身一体の医療", body: "予防・メンタル・看取りの尊厳、地域包括ケアに精神文化資源を接続。" },
  { title: "善い競争×共助", body: "協同組合と社会的企業、公共調達の社会価値加点で市場設計を刷新。" },
  { title: "自然との誓約", body: "縄文の知恵を土台に、静けさの都市、里山回廊、再エネの地域主権化。" },
  { title: "対話の安全保障", body: "多層対話アーキテクチャと自律防衛の両立で分断の連鎖を断つ。" },
] as const;

const timeline = [
  { kicker: "PRIMORDIA", title: "縄文の記憶", body: "集団戦争なき長期安定。調和の叡智を現代へ輸血。" },
  { kicker: "CONTINENTIA", title: "大陸の反復", body: "富と技術の蓄積にもかかわらず争いが再帰する歴史を乗り越える。" },
  { kicker: "AXIS", title: "火星×金星の均衡", body: "競争と調和の意識を統合し、文明の位相を一段上げる。" },
  { kicker: "TRANSMIGRA", title: "転相", body: "魂が物質以上の価値を見出し、次なる段階へ。" },
] as const;