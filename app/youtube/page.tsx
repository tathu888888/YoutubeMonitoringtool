// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import { useSession, signIn } from "next-auth/react";

// type Row = {
//   videoId: string;
//   title: string;
//   views: number;
//   likes: number;
//   comments: number;
//   estimatedRevenue?: number | null;
//   rpm?: number | null;
//   monetizedPlaybacks?: number | null;
// };

// export default function YoutubeDashboard() {
//   const { data: session, status } = useSession();
//   const [loading, setLoading] = useState(false);
//   const [err, setErr] = useState<string | null>(null);
//   const [rows, setRows] = useState<Row[]>([]);
//   const [range, setRange] = useState<string>("");

//   const canUse = status === "authenticated";

//   const fetchAll = async () => {
//     setLoading(true);
//     setErr(null);
//     try {
//       const [vRes, rRes] = await Promise.all([
//         fetch("/api/youtube/videos"),
//         fetch("/api/youtube/revenue"), // 403でもOKにする
//       ]);

//       if (vRes.status === 401) throw new Error("YouTube連携するためにログインが必要です。");
//       const vJson = await vRes.json();
//       const base: Row[] = (vJson.rows ?? []).map((x: any) => ({
//         videoId: x.videoId,
//         title: x.title,
//         views: x.views,
//         likes: x.likes,
//         comments: x.comments,
//         estimatedRevenue: null,
//         rpm: null,
//         monetizedPlaybacks: null,
//       }));

//       let revenueMap = new Map<string, any>();
//       if (rRes.ok) {
//         const rJson = await rRes.json();
//         setRange(`${rJson.startDate} → ${rJson.endDate}`);
//         for (const r of rJson.rows ?? []) revenueMap.set(r.videoId, r);
//       } else {
//         const rJson = await rRes.json().catch(() => ({}));
//         // 収益が取れないのは仕様として許容（表示だけ案内）
//         setErr(rJson?.error ?? null);
//       }

//       const merged = base.map((b) => {
//         const m = revenueMap.get(b.videoId);
//         return m
//           ? { ...b, estimatedRevenue: m.estimatedRevenue, rpm: m.rpm, monetizedPlaybacks: m.monetizedPlaybacks }
//           : b;
//       });

//       setRows(merged);
//     } catch (e: any) {
//       setErr(e?.message ?? "エラー");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (canUse) fetchAll();
//   }, [canUse]);

//   const sumRevenue = useMemo(() => {
//     return rows.reduce((a, r) => a + (r.estimatedRevenue ?? 0), 0);
//   }, [rows]);

//   if (!canUse) {
//     return (
//       <div className="min-h-screen bg-black text-zinc-200 grid place-items-center p-8">
//         <div className="max-w-xl w-full rounded-2xl border border-amber-200/10 bg-white/5 p-6">
//           <div className="text-lg font-semibold">YouTube ダッシュボード</div>
//           <p className="mt-2 text-sm text-zinc-400">YouTubeのメタデータを表示するため、Googleでログインしてください。</p>
//           <button
//             onClick={() => signIn("google")}
//             className="mt-4 w-full rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 px-4 py-3 text-sm font-semibold text-black"
//           >
//             Googleでログイン
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-black text-zinc-200 p-6">
//       <div className="mx-auto max-w-7xl">
//         <div className="flex items-end justify-between gap-4">
//           <div>
//             <h1 className="text-2xl font-semibold text-zinc-50">YouTube メタデータ</h1>
//             <div className="mt-1 text-xs text-zinc-400">
//               収益レンジ: {range || "（収益APIが許可されていない場合は空）"}
//             </div>
//           </div>

//           <button
//             onClick={fetchAll}
//             className="rounded-xl border border-amber-200/20 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
//           >
//             {loading ? "Fetching..." : "再取得"}
//           </button>
//         </div>

//         {err && (
//           <div className="mt-4 rounded-xl border border-amber-300/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
//             {err}
//           </div>
//         )}

//         <div className="mt-6 grid gap-4 sm:grid-cols-3">
//           <Kpi label="動画数" value={rows.length} />
//           <Kpi label="合計推定収益" value={sumRevenue ? sumRevenue.toFixed(2) : "-"} />
//           <Kpi label="備考" value="収益は権限/収益化状況で非表示になり得ます" />
//         </div>

//         <div className="mt-6 overflow-hidden rounded-2xl border border-amber-200/10 bg-white/5">
//           <div className="overflow-x-auto">
//             <table className="min-w-full text-left text-sm">
//               <thead className="bg-white/5 text-zinc-200/80">
//                 <tr>
//                   <th className="px-4 py-3">Title</th>
//                   <th className="px-4 py-3">Views</th>
//                   <th className="px-4 py-3">Likes</th>
//                   <th className="px-4 py-3">Comments</th>
//                   <th className="px-4 py-3">Revenue</th>
//                   <th className="px-4 py-3">RPM</th>
//                   <th className="px-4 py-3">Monetized</th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-white/5">
//                 {rows.map((r) => (
//                   <tr key={r.videoId} className="hover:bg-white/5">
//                     <td className="px-4 py-3">
//                       <div className="font-medium text-zinc-50">{r.title}</div>
//                       <div className="text-xs text-zinc-400">{r.videoId}</div>
//                     </td>
//                     <td className="px-4 py-3 tabular-nums">{r.views ?? "-"}</td>
//                     <td className="px-4 py-3 tabular-nums">{r.likes ?? "-"}</td>
//                     <td className="px-4 py-3 tabular-nums">{r.comments ?? "-"}</td>
//                     <td className="px-4 py-3 tabular-nums">
//                       {r.estimatedRevenue == null ? "-" : r.estimatedRevenue.toFixed(2)}
//                     </td>
//                     <td className="px-4 py-3 tabular-nums">{r.rpm == null ? "-" : r.rpm.toFixed(2)}</td>
//                     <td className="px-4 py-3 tabular-nums">{r.monetizedPlaybacks ?? "-"}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         <div className="mt-6 text-xs text-zinc-500">
//           ※ RPMは「1000再生あたりの収益」を意味します。
//         </div>
//       </div>
//     </div>
//   );
// }

// function Kpi(props: { label: string; value: any }) {
//   return (
//     <div className="rounded-2xl border border-amber-200/10 bg-white/5 p-4">
//       <div className="text-xs text-zinc-400">{props.label}</div>
//       <div className="mt-2 text-lg font-semibold text-zinc-50 tabular-nums">{props.value}</div>
//     </div>
//   );
// }

// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import { useSession, signIn } from "next-auth/react";

// type Row = {
//   videoId: string;
//   title: string;
//   description?: string;
//   publishedAt?: string; // ISO
//   views: number;
//   likes: number;
//   comments: number;
//   estimatedRevenue?: number | null;
//   rpm?: number | null;
//   monetizedPlaybacks?: number | null;
// };

// function toDateKey(d: Date) {
//   const y = d.getFullYear();
//   const m = String(d.getMonth() + 1).padStart(2, "0");
//   const day = String(d.getDate()).padStart(2, "0");
//   return `${y}-${m}-${day}`;
// }

// function escRegExp(s: string) {
//   return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// }

// function highlight(text: string, query: string) {
//   if (!text) return "";
//   const qq = query.trim().toLowerCase();
//   if (!qq) return text;

//   const words = qq.split(/\s+/).filter(Boolean);
//   if (words.length === 0) return text;

//   const re = new RegExp(`(${words.map(escRegExp).join("|")})`, "gi");

//   // NOTE: RegExp#test は stateful の場合があるので、match 判定は match で行う
//   const parts = text.split(re);

//   return parts.map((part, i) => {
//     const isHit = re.test(part);
//     // re.test の stateful を避けるために都度 new RegExp
//     const hitRe = new RegExp(`^(${words.map(escRegExp).join("|")})$`, "i");
//     return hitRe.test(part) ? (
//       <mark key={i} className="rounded bg-amber-400/20 px-1 text-amber-100">
//         {part}
//       </mark>
//     ) : (
//       <React.Fragment key={i}>{part}</React.Fragment>
//     );
//   });
// }

// function safeNumber(x: any, fallback = 0) {
//   const n = Number(x);
//   return Number.isFinite(n) ? n : fallback;
// }

// export default function YoutubeDashboard() {
//   const { status } = useSession();

//   const [loading, setLoading] = useState(false);
//   const [err, setErr] = useState<string | null>(null);
//   const [rows, setRows] = useState<Row[]>([]);
//   const [range, setRange] = useState<string>("");

//   // ✅ フィルタ
//   const [q, setQ] = useState("");
//   const [inDesc, setInDesc] = useState(true);
//   const [start, setStart] = useState(""); // yyyy-mm-dd
//   const [end, setEnd] = useState(""); // yyyy-mm-dd

//   // ✅ ソート
//   const [sortKey, setSortKey] = useState<
//     "publishedAt" | "views" | "likes" | "comments" | "revenue" | "rpm"
//   >("views");
//   const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");

//   const canUse = status === "authenticated";

//   const fetchAll = async () => {
//     setLoading(true);
//     setErr(null);

//     try {
//       const [vRes, rRes] = await Promise.all([
//         fetch("/api/youtube/videos"),
//         fetch("/api/youtube/revenue"), // 403でもOKにする
//       ]);

//       if (vRes.status === 401) throw new Error("YouTube連携するためにログインが必要です。");

//       const vJson = await vRes.json().catch(() => ({}));

//       // videos 側が publishedAt / description を返す想定
//       const base: Row[] = (vJson.rows ?? []).map((x: any) => ({
//         videoId: String(x.videoId ?? ""),
//         title: String(x.title ?? ""),
//         description: x.description ?? "",
//         publishedAt: x.publishedAt ?? undefined,
//         views: safeNumber(x.views, 0),
//         likes: safeNumber(x.likes, 0),
//         comments: safeNumber(x.comments, 0),
//         estimatedRevenue: null,
//         rpm: null,
//         monetizedPlaybacks: null,
//       }));

//       const revenueMap = new Map<string, any>();

//       if (rRes.ok) {
//         const rJson = await rRes.json().catch(() => ({}));
//         setRange(`${rJson.startDate} → ${rJson.endDate}`);
//         for (const r of rJson.rows ?? []) revenueMap.set(String(r.videoId), r);
//       } else {
//         const rJson = await rRes.json().catch(() => ({}));
//         // 収益が取れないのは仕様として許容
//         setErr(rJson?.error ?? null);
//       }

//       const merged = base.map((b) => {
//         const m = revenueMap.get(b.videoId);
//         return m
//           ? {
//               ...b,
//               estimatedRevenue: m.estimatedRevenue ?? null,
//               rpm: m.rpm ?? null,
//               monetizedPlaybacks: m.monetizedPlaybacks ?? null,
//             }
//           : b;
//       });

//       // ✅ 初回だけ直近30日を入れたい場合（任意）
//       // if (!start && !end) {
//       //   const today = new Date();
//       //   const s = new Date();
//       //   s.setDate(today.getDate() - 30);
//       //   setStart(toDateKey(s));
//       //   setEnd(toDateKey(today));
//       // }

//       setRows(merged);
//     } catch (e: any) {
//       setErr(e?.message ?? "エラー");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (canUse) fetchAll();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [canUse]);

//   // ✅ 絞り込み（複数ワードAND / タイトル+説明 / 投稿日）
//   const filtered = useMemo(() => {
//     const qq = q.trim().toLowerCase();
//     const words = qq ? qq.split(/\s+/).filter(Boolean) : [];

//     const startD = start ? new Date(`${start}T00:00:00`) : null;
//     const endD = end ? new Date(`${end}T23:59:59`) : null;

//     return rows.filter((r) => {
//       // date filter
//       if (startD || endD) {
//         if (!r.publishedAt) return false; // 日付不明は除外（必要なら true に変更）
//         const d = new Date(r.publishedAt);
//         if (startD && d < startD) return false;
//         if (endD && d > endD) return false;
//       }

//       // keyword filter
//       if (words.length > 0) {
//         const hay = inDesc
//           ? `${r.title ?? ""}\n${r.description ?? ""}\n${r.videoId ?? ""}`.toLowerCase()
//           : `${r.title ?? ""}\n${r.videoId ?? ""}`.toLowerCase();

//         // AND検索（全部含む）
//         if (!words.every((w) => hay.includes(w))) return false;
//       }

//       return true;
//     });
//   }, [rows, q, inDesc, start, end]);

//   // ✅ ソート（フィルタ結果に適用）
//   const sorted = useMemo(() => {
//     const arr = [...filtered];
//     const dir = sortDir === "asc" ? 1 : -1;

//     const get = (r: Row) => {
//       switch (sortKey) {
//         case "publishedAt":
//           return r.publishedAt ? new Date(r.publishedAt).getTime() : 0;
//         case "views":
//           return r.views ?? 0;
//         case "likes":
//           return r.likes ?? 0;
//         case "comments":
//           return r.comments ?? 0;
//         case "revenue":
//           return r.estimatedRevenue ?? -1;
//         case "rpm":
//           return r.rpm ?? -1;
//         default:
//           return 0;
//       }
//     };

//     arr.sort((a, b) => (get(a) - get(b)) * dir);
//     return arr;
//   }, [filtered, sortKey, sortDir]);

//   const sumRevenueAll = useMemo(() => rows.reduce((a, r) => a + (r.estimatedRevenue ?? 0), 0), [rows]);
//   const sumRevenueFiltered = useMemo(
//     () => sorted.reduce((a, r) => a + (r.estimatedRevenue ?? 0), 0),
//     [sorted]
//   );

//   if (!canUse) {
//     return (
//       <div className="min-h-screen bg-black text-zinc-200 grid place-items-center p-8">
//         <div className="max-w-xl w-full rounded-2xl border border-amber-200/10 bg-white/5 p-6">
//           <div className="text-lg font-semibold">YouTube ダッシュボード</div>
//           <p className="mt-2 text-sm text-zinc-400">YouTubeのメタデータを表示するため、Googleでログインしてください。</p>
//           <button
//             onClick={() => signIn("google")}
//             className="mt-4 w-full rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 px-4 py-3 text-sm font-semibold text-black"
//           >
//             Googleでログイン
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-black text-zinc-200 p-6">
//       <div className="mx-auto max-w-7xl">
//         <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
//           <div>
//             <h1 className="text-2xl font-semibold text-zinc-50">YouTube メタデータ</h1>
//             <div className="mt-1 text-xs text-zinc-400">収益レンジ: {range || "（収益APIが許可されていない場合は空）"}</div>
//           </div>

//           <button
//             onClick={fetchAll}
//             className="rounded-xl border border-amber-200/20 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
//           >
//             {loading ? "Fetching..." : "再取得"}
//           </button>
//         </div>

//         {/* ✅ 検索・フィルタ・ソートUI */}
//         <div className="mt-6 rounded-2xl border border-amber-200/10 bg-white/5 p-4">
//           <div className="grid gap-4 md:grid-cols-3">
//             <div className="md:col-span-1">
//               <div className="text-xs text-zinc-400 mb-2">キーワード（複数ワードOK：スペース区切りAND検索）</div>
//               <input
//                 value={q}
//                 onChange={(e) => setQ(e.target.value)}
//                 placeholder="例：レビュー Sunstar 仕訳"
//                 className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none focus:border-amber-400/40"
//               />
//               <label className="mt-2 flex items-center gap-2 text-xs text-zinc-300 select-none">
//                 <input type="checkbox" checked={inDesc} onChange={(e) => setInDesc(e.target.checked)} />
//                 説明文も検索に含める
//               </label>
//               <div className="mt-2 text-[11px] text-zinc-500">
//                 ※ description / publishedAt がAPIから返っていない場合、絞り込み/表示が一部効きません
//               </div>
//             </div>

//             <div className="md:col-span-2">
//               <div className="grid gap-3 sm:grid-cols-2">
//                 <div>
//                   <div className="text-xs text-zinc-400 mb-2">開始日（投稿日）</div>
//                   <input
//                     type="date"
//                     value={start}
//                     onChange={(e) => setStart(e.target.value)}
//                     className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none focus:border-amber-400/40"
//                   />
//                 </div>
//                 <div>
//                   <div className="text-xs text-zinc-400 mb-2">終了日（投稿日）</div>
//                   <input
//                     type="date"
//                     value={end}
//                     onChange={(e) => setEnd(e.target.value)}
//                     className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none focus:border-amber-400/40"
//                   />
//                 </div>
//               </div>

//               <div className="mt-3 flex flex-wrap items-center gap-2">
//                 <select
//                   value={sortKey}
//                   onChange={(e) => setSortKey(e.target.value as any)}
//                   className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs"
//                 >
//                   <option value="views">Views</option>
//                   <option value="likes">Likes</option>
//                   <option value="comments">Comments</option>
//                   <option value="revenue">Revenue</option>
//                   <option value="rpm">RPM</option>
//                   <option value="publishedAt">Published</option>
//                 </select>

//                 <button
//                   onClick={() => setSortDir((d) => (d === "desc" ? "asc" : "desc"))}
//                   className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs hover:bg-black/40"
//                 >
//                   {sortDir === "desc" ? "↓ 降順" : "↑ 昇順"}
//                 </button>

//                 <button
//                   onClick={() => {
//                     setQ("");
//                     setStart("");
//                     setEnd("");
//                     setInDesc(true);
//                     setSortKey("views");
//                     setSortDir("desc");
//                   }}
//                   className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs hover:bg-black/40"
//                 >
//                   条件クリア
//                 </button>

//                 <div className="ml-auto text-xs text-zinc-400">
//                   表示件数: <span className="text-zinc-100 font-semibold tabular-nums">{sorted.length}</span> /{" "}
//                   <span className="tabular-nums">{rows.length}</span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {err && (
//           <div className="mt-4 rounded-xl border border-amber-300/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
//             {err}
//           </div>
//         )}

//         {/* KPI */}
//         <div className="mt-6 grid gap-4 sm:grid-cols-3">
//           <Kpi label="動画数（フィルタ後）" value={sorted.length} />
//           <Kpi label="合計推定収益（フィルタ後）" value={sumRevenueFiltered ? sumRevenueFiltered.toFixed(2) : "-"} />
//           <Kpi label="合計推定収益（全体）" value={sumRevenueAll ? sumRevenueAll.toFixed(2) : "-"} />
//         </div>

//         {/* TABLE */}
//         <div className="mt-6 overflow-hidden rounded-2xl border border-amber-200/10 bg-white/5">
//           <div className="overflow-x-auto">
//             <table className="min-w-full text-left text-sm">
//               <thead className="bg-white/5 text-zinc-200/80">
//                 <tr>
//                   <th className="px-4 py-3">Title</th>
//                   <th className="px-4 py-3">Published</th>
//                   <th className="px-4 py-3">Views</th>
//                   <th className="px-4 py-3">Likes</th>
//                   <th className="px-4 py-3">Comments</th>
//                   <th className="px-4 py-3">Revenue</th>
//                   <th className="px-4 py-3">RPM</th>
//                   <th className="px-4 py-3">Monetized</th>
//                 </tr>
//               </thead>

//        <tbody className="divide-y divide-white/5">
//   {sorted.map((r) => (
//     <tr key={r.videoId} className="hover:bg-white/5">
//       <td className="px-4 py-3">
//         <div className="font-medium text-zinc-50">{highlight(r.title, q)}</div>
//         <div className="text-xs text-zinc-400">{highlight(r.videoId, q)}</div>

//         {r.description ? (
//           <div className="mt-1 line-clamp-2 text-xs text-zinc-400">
//             {highlight(r.description, q)}
//           </div>
//         ) : (
//           <div className="mt-1 text-xs text-zinc-500">（descriptionなし）</div>
//         )}
//       </td>

//       <td className="px-4 py-3 text-xs text-zinc-300">
//         {r.publishedAt ? new Date(r.publishedAt).toLocaleString() : "-"}
//       </td>

//       <td className="px-4 py-3 tabular-nums">{r.views ?? "-"}</td>
//       <td className="px-4 py-3 tabular-nums">{r.likes ?? "-"}</td>
//       <td className="px-4 py-3 tabular-nums">{r.comments ?? "-"}</td>

//       <td className="px-4 py-3 tabular-nums">
//         {r.estimatedRevenue == null ? "-" : Number(r.estimatedRevenue).toFixed(2)}
//       </td>
//       <td className="px-4 py-3 tabular-nums">{r.rpm == null ? "-" : Number(r.rpm).toFixed(2)}</td>
//       <td className="px-4 py-3 tabular-nums">{r.monetizedPlaybacks ?? "-"}</td>
//     </tr>
//   ))}

//   {sorted.length === 0 && (
//     <tr>
//       <td className="px-4 py-6 text-sm text-zinc-400" colSpan={8}>
//         条件に一致する動画がありません。
//       </td>
//     </tr>
//   )}
// </tbody>
//             </table>
//           </div>
//         </div>

//         <div className="mt-6 text-xs text-zinc-500">※ RPMは「1000再生あたりの収益」を意味します。</div>
//       </div>
//     </div>
//   );
// }

// function Kpi(props: { label: string; value: any }) {
//   return (
//     <div className="rounded-2xl border border-amber-200/10 bg-white/5 p-4">
//       <div className="text-xs text-zinc-400">{props.label}</div>
//       <div className="mt-2 text-lg font-semibold text-zinc-50 tabular-nums">{props.value}</div>
//     </div>
//   );
// }

"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSession, signIn } from "next-auth/react";

type Row = {
  videoId: string;
  title: string;
  description?: string;
  publishedAt?: string;
  views: number;
  likes: number;
  comments: number;
  estimatedRevenue?: number | null;
  rpm?: number | null;
  monetizedPlaybacks?: number | null;
};

function useDebouncedValue<T>(value: T, delayMs: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}

export default function YoutubeDashboard() {
  const { status } = useSession();
  const canUse = status === "authenticated";

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [range, setRange] = useState<string>("");

  // ✅ 検索条件（変更したら再クエリ）
  const [q, setQ] = useState("");
  const [inDesc, setInDesc] = useState(true);
  const [from, setFrom] = useState(""); // YYYY-MM-DD
  const [to, setTo] = useState(""); // YYYY-MM-DD

  // キーワードだけデバウンス（タイプのたびにAPI叩かない）
  const qDebounced = useDebouncedValue(q, 300);

  // ✅ サーバー側検索用URL（あなたのAPIは q/from/to を受ける）
  const videosUrl = useMemo(() => {
    const sp = new URLSearchParams();
    if (qDebounced.trim()) sp.set("q", qDebounced.trim());
    if (from) sp.set("from", from);
    if (to) sp.set("to", to);
    // サーバー側で説明含める/含めないを切り替えたい場合（任意）
    sp.set("inDesc", inDesc ? "1" : "0");
    const qs = sp.toString();
    return qs ? `/api/youtube/videos?${qs}` : `/api/youtube/videos`;
  }, [qDebounced, from, to, inDesc]);

  const fetchAll = async () => {
    setLoading(true);
    setErr(null);

    try {
      // ✅ 条件付きで videos を再取得
      const [vRes, rRes] = await Promise.all([
        fetch(videosUrl),
        fetch("/api/youtube/revenue"), // 収益はとりあえず固定（必要なら同じ条件に合わせてもOK）
      ]);

      if (vRes.status === 401) throw new Error("YouTube連携するためにログインが必要です。");

      const vJson = await vRes.json().catch(() => ({}));
      const base: Row[] = (vJson.rows ?? []).map((x: any) => ({
        videoId: x.videoId,
        title: x.title,
        description: x.description ?? "",
        publishedAt: x.publishedAt ?? undefined,
        views: x.views,
        likes: x.likes,
        comments: x.comments,
        estimatedRevenue: null,
        rpm: null,
        monetizedPlaybacks: null,
      }));

      // 収益は403等を許容
      let revenueMap = new Map<string, any>();
      if (rRes.ok) {
        const rJson = await rRes.json().catch(() => ({}));
        setRange(`${rJson.startDate} → ${rJson.endDate}`);
        for (const r of rJson.rows ?? []) revenueMap.set(r.videoId, r);
      } else {
        const rJson = await rRes.json().catch(() => ({}));
        setErr(rJson?.error ?? null);
      }

      const merged = base.map((b) => {
        const m = revenueMap.get(b.videoId);
        return m
          ? { ...b, estimatedRevenue: m.estimatedRevenue, rpm: m.rpm, monetizedPlaybacks: m.monetizedPlaybacks }
          : b;
      });

      setRows(merged);
    } catch (e: any) {
      setErr(e?.message ?? "エラー");
    } finally {
      setLoading(false);
    }
  };

  // ✅ ここが肝：条件(videosUrl)が変わったら再クエリ
  useEffect(() => {
    if (canUse) fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canUse, videosUrl]);

  const sumRevenue = useMemo(() => rows.reduce((a, r) => a + (r.estimatedRevenue ?? 0), 0), [rows]);

  if (!canUse) {
    return (
      <div className="min-h-screen bg-black text-zinc-200 grid place-items-center p-8">
        <div className="max-w-xl w-full rounded-2xl border border-amber-200/10 bg-white/5 p-6">
          <div className="text-lg font-semibold">YouTube ダッシュボード</div>
          <p className="mt-2 text-sm text-zinc-400">YouTubeのメタデータを表示するため、Googleでログインしてください。</p>
          <button
            onClick={() => signIn("google")}
            className="mt-4 w-full rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 px-4 py-3 text-sm font-semibold text-black"
          >
            Googleでログイン
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-200 p-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-50">YouTube メタデータ</h1>
            <div className="mt-1 text-xs text-zinc-400">収益レンジ: {range || "（収益APIが許可されていない場合は空）"}</div>
            <div className="mt-1 text-[11px] text-zinc-500">videosUrl: {videosUrl}</div>
          </div>

          <button
            onClick={fetchAll}
            className="rounded-xl border border-amber-200/20 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
          >
            {loading ? "Fetching..." : "再取得"}
          </button>
        </div>

        {/* ✅ 検索UI（変更＝再クエリ） */}
        <div className="mt-6 rounded-2xl border border-amber-200/10 bg-white/5 p-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="md:col-span-1">
              <div className="text-xs text-zinc-400 mb-2">キーワード</div>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="例：レビュー / Sunstar / 仕訳 など"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none focus:border-amber-400/40"
              />
              <label className="mt-2 flex items-center gap-2 text-xs text-zinc-300">
                <input type="checkbox" checked={inDesc} onChange={(e) => setInDesc(e.target.checked)} />
                説明文も検索に含める
              </label>
            </div>

            <div className="md:col-span-2">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="text-xs text-zinc-400 mb-2">開始日</div>
                  <input
                    type="date"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none focus:border-amber-400/40"
                  />
                </div>
                <div>
                  <div className="text-xs text-zinc-400 mb-2">終了日</div>
                  <input
                    type="date"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm outline-none focus:border-amber-400/40"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setQ("");
                    setFrom("");
                    setTo("");
                    setInDesc(true);
                  }}
                  className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-xs hover:bg-black/40"
                >
                  条件クリア
                </button>
                <div className="ml-auto text-xs text-zinc-400">
                  表示件数: <span className="text-zinc-100 font-semibold tabular-nums">{rows.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {err && (
          <div className="mt-4 rounded-xl border border-amber-300/25 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
            {err}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Kpi label="動画数" value={rows.length} />
          <Kpi label="合計推定収益" value={sumRevenue ? sumRevenue.toFixed(2) : "-"} />
          <Kpi label="備考" value="検索条件変更で再クエリします" />
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-amber-200/10 bg-white/5">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-white/5 text-zinc-200/80">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Published</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Likes</th>
                  <th className="px-4 py-3">Comments</th>
                  <th className="px-4 py-3">Revenue</th>
                  <th className="px-4 py-3">RPM</th>
                  <th className="px-4 py-3">Monetized</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {rows.map((r) => (
                  <tr key={r.videoId} className="hover:bg-white/5">
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-50">{r.title}</div>
                      <div className="text-xs text-zinc-400">{r.videoId}</div>
                      {r.description ? <div className="mt-1 line-clamp-2 text-xs text-zinc-400">{r.description}</div> : null}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-300">
                      {r.publishedAt ? new Date(r.publishedAt).toLocaleString() : "-"}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{r.views ?? "-"}</td>
                    <td className="px-4 py-3 tabular-nums">{r.likes ?? "-"}</td>
                    <td className="px-4 py-3 tabular-nums">{r.comments ?? "-"}</td>
                    <td className="px-4 py-3 tabular-nums">{r.estimatedRevenue == null ? "-" : r.estimatedRevenue.toFixed(2)}</td>
                    <td className="px-4 py-3 tabular-nums">{r.rpm == null ? "-" : r.rpm.toFixed(2)}</td>
                    <td className="px-4 py-3 tabular-nums">{r.monetizedPlaybacks ?? "-"}</td>
                  </tr>
                ))}
                {rows.length === 0 && !loading && (
                  <tr>
                    <td className="px-4 py-6 text-sm text-zinc-400" colSpan={8}>
                      条件に一致する動画がありません。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-6 text-xs text-zinc-500">※ RPMは「1000再生あたりの収益」を意味します。</div>
      </div>
    </div>
  );
}

function Kpi(props: { label: string; value: any }) {
  return (
    <div className="rounded-2xl border border-amber-200/10 bg-white/5 p-4">
      <div className="text-xs text-zinc-400">{props.label}</div>
      <div className="mt-2 text-lg font-semibold text-zinc-50 tabular-nums">{props.value}</div>
    </div>
  );
}