// import { NextResponse } from "next/server";
// import { google } from "googleapis";
// import { getServerSession } from "next-auth";
// import { authOptions } from "../../auth/[...nextauth]/options";

// export const runtime = "nodejs";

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

// const WANT = 500; // ✅ ここが500件

// function chunk<T>(arr: T[], size: number) {
//   const out: T[][] = [];
//   for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
//   return out;
// }

// export async function GET() {
//   const session: any = await getServerSession(authOptions as any);
//   const accessToken = session?.accessToken as string | undefined;

//   if (!accessToken) {
//     return NextResponse.json({ error: "NOT_SIGNED_IN" }, { status: 401 });
//   }

//   const auth = new google.auth.OAuth2();
//   auth.setCredentials({ access_token: accessToken });

//   const youtube = google.youtube({ version: "v3", auth });

//   // 1) uploads playlist を取得
//   const ch = await youtube.channels.list({
//     part: ["contentDetails"],
//     mine: true,
//     maxResults: 1,
//   });

//   const uploadsPlaylistId = ch.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
//   if (!uploadsPlaylistId) {
//     return NextResponse.json({ error: "CHANNEL_NOT_FOUND" }, { status: 400 });
//   }

//   // 2) uploads をページングして videoId を集める（まずは WANT 件以上を目標）
//   const collectedIds: string[] = [];
//   let pageToken: string | undefined = undefined;
//   let pages = 0;

//   // 「公開が少ない」チャンネルだと、WANT集めるために playlist をかなり遡る必要があるので
//   // ループ無限防止でガード（必要なら増やしてOK）
//   const MAX_PAGES = 200; // 200 * 50 = 10,000 videoId までスキャン

//   while (collectedIds.length < WANT && pages < MAX_PAGES) {
//     pages++;

//     const pl = await youtube.playlistItems.list({
//       part: ["contentDetails"],
//       playlistId: uploadsPlaylistId,
//       maxResults: 50,
//       pageToken,
//     });

//     const ids =
//       (pl.data.items ?? [])
//         .map((it) => it.contentDetails?.videoId)
//         .filter(Boolean) as string[];

//     if (!ids.length) break;

//     // 3) status を見るために 50件単位で videos.list → 公開＆processed のみ追加
//     const vids = await youtube.videos.list({
//       part: ["status"],
//       id: ids,
//       maxResults: 50,
//     });

//     for (const v of vids.data.items ?? []) {
//       const privacy = v.status?.privacyStatus; // public|unlisted|private
//       const upload = v.status?.uploadStatus;   // processed 等
//       if (privacy === "public" && upload === "processed" && v.id) {
//         collectedIds.push(v.id);
//         if (collectedIds.length >= WANT) break;
//       }
//     }

//     pageToken = pl.data.nextPageToken ?? undefined;
//     if (!pageToken) break;
//   }

//   const finalIds = collectedIds.slice(0, WANT);
//   if (!finalIds.length) {
//     return NextResponse.json({
//       rows: [] as Row[],
//       debug: { want: WANT, gotPublicProcessedIds: 0, pagesScanned: pages },
//     });
//   }

//   // 4) 最終IDを 50件ずつに分割して snippet/statistics を取得
//   const rows: Row[] = [];
//   const batches = chunk(finalIds, 50);

//   for (const ids of batches) {
//     const res = await youtube.videos.list({
//       part: ["snippet", "statistics", "status"],
//       id: ids,
//       maxResults: 50,
//     });

//     for (const v of res.data.items ?? []) {
//       // 念のためもう一度フィルタ（保険）
//       if (v.status?.privacyStatus !== "public" || v.status?.uploadStatus !== "processed") continue;

//       rows.push({
//         videoId: v.id!,
//         title: v.snippet?.title ?? "",
//         publishedAt: v.snippet?.publishedAt ?? undefined,
//         views: v.statistics?.viewCount ? Number(v.statistics.viewCount) : undefined,
//         likes: v.statistics?.likeCount ? Number(v.statistics.likeCount) : undefined,
//         comments: v.statistics?.commentCount ? Number(v.statistics.commentCount) : undefined,
//         estimatedRevenue: null,
//         rpm: null,
//         monetizedPlaybacks: null,
//       });
//     }
//   }

//   return NextResponse.json({
//     rows,
//     debug: {
//       want: WANT,
//       gotPublicProcessedIds: finalIds.length,
//       gotRows: rows.length,
//       pagesScanned: pages,
//       batches: batches.length,
//     },
//   });
// }


// import { NextResponse } from "next/server";
// import { google } from "googleapis";
// import { getServerSession } from "next-auth";
// import { authOptions } from "../../auth/[...nextauth]/options";

// export const runtime = "nodejs";

// type Row = {
//   videoId: string;
//   title: string;
//   description?: string;
//   publishedAt?: string;
//   views?: number;
//   likes?: number;
//   comments?: number;
//   estimatedRevenue?: number | null;
//   rpm?: number | null;
//   monetizedPlaybacks?: number | null;
// };

// const WANT = 500;

// function chunk<T>(arr: T[], size: number) {
//   const out: T[][] = [];
//   for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
//   return out;
// }

// function parseDateLike(s: string | null): Date | null {
//   if (!s) return null;
//   if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(`${s}T00:00:00.000Z`);
//   const d = new Date(s);
//   return isNaN(d.getTime()) ? null : d;
// }

// function inRangeISO(publishedAt: string | undefined, from: Date | null, to: Date | null) {
//   if (!from && !to) return true;
//   if (!publishedAt) return false;
//   const d = new Date(publishedAt);
//   if (isNaN(d.getTime())) return false;
//   if (from && d < from) return false;
//   if (to && d > to) return false;
//   return true;
// }

// function matchKeyword(title: string, description: string | undefined, q: string | null, inDesc: boolean) {
//   if (!q) return true;
//   const kw = q.trim().toLowerCase();
//   if (!kw) return true;
//   const t = (title ?? "").toLowerCase();
//   if (!inDesc) return t.includes(kw);
//   const desc = (description ?? "").toLowerCase();
//   return t.includes(kw) || desc.includes(kw);
// }

// export async function GET(req: Request) {
//   try {
//     const url = new URL(req.url);
//     const q = url.searchParams.get("q"); // title/description 検索
//     const inDesc = url.searchParams.get("inDesc") !== "0"; // デフォルト true
//     const from = parseDateLike(url.searchParams.get("from"));
//     const toRaw = parseDateLike(url.searchParams.get("to"));

//     const to =
//       toRaw && /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get("to") ?? "")
//         ? new Date(toRaw.getTime() + 24 * 60 * 60 * 1000 - 1)
//         : toRaw;

//     const session: any = await getServerSession(authOptions as any);
//     const accessToken = session?.accessToken as string | undefined;

//     if (!accessToken) {
//       return NextResponse.json({ error: "NOT_SIGNED_IN" }, { status: 401 });
//     }

//     const auth = new google.auth.OAuth2();
//     auth.setCredentials({ access_token: accessToken });
//     const youtube = google.youtube({ version: "v3", auth });

//     // 1) uploads playlist を取得
//     const ch = await youtube.channels.list({
//       part: ["contentDetails"],
//       mine: true,
//       maxResults: 1,
//     });

//     const uploadsPlaylistId = ch.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
//     if (!uploadsPlaylistId) {
//       return NextResponse.json({ error: "CHANNEL_NOT_FOUND" }, { status: 400 });
//     }

//     // 2) uploads をページングして videoId を収集（Setで重複排除）
//     const idSet = new Set<string>();
//     let pageToken: string | undefined = undefined;
//     let pages = 0;
//     const MAX_PAGES = 200;

//     while (idSet.size < WANT && pages < MAX_PAGES) {
//       pages++;

//       const pl = await youtube.playlistItems.list({
//         part: ["contentDetails"],
//         playlistId: uploadsPlaylistId,
//         maxResults: 50,
//         pageToken,
//       });

//       const ids =
//         (pl.data.items ?? [])
//           .map((it) => it.contentDetails?.videoId)
//           .filter(Boolean) as string[];

//       if (!ids.length) break;

//       const vidsStatus = await youtube.videos.list({
//         part: ["status"],
//         id: ids,
//         maxResults: 50,
//       });

//       for (const v of vidsStatus.data.items ?? []) {
//         const privacy = v.status?.privacyStatus;
//         const upload = v.status?.uploadStatus;
//         if (privacy === "public" && upload === "processed" && v.id) {
//           idSet.add(v.id);
//           if (idSet.size >= WANT) break;
//         }
//       }

//       pageToken = pl.data.nextPageToken ?? undefined;
//       if (!pageToken) break;
//     }

//     const finalIds = Array.from(idSet).slice(0, WANT);

//     if (!finalIds.length) {
//       return NextResponse.json({
//         rows: [] as Row[],
//         debug: { want: WANT, gotPublicProcessedIds: 0, pagesScanned: pages },
//       });
//     }

//     // 3) 50件ずつ snippet/statistics を取得（rows側でもseenで重複排除）
//     const rows: Row[] = [];
//     const seen = new Set<string>();
//     const batches = chunk(finalIds, 50);

//     for (const ids of batches) {
//       const res = await youtube.videos.list({
//         part: ["snippet", "statistics", "status"],
//         id: ids,
//         maxResults: 50,
//       });

//       for (const v of res.data.items ?? []) {
//         if (!v.id) continue;
//         if (seen.has(v.id)) continue; // ✅ 最終防衛ライン
//         seen.add(v.id);

//         if (v.status?.privacyStatus !== "public") continue;
//         if (v.status?.uploadStatus !== "processed") continue;

//         const title = v.snippet?.title ?? "";
//         const description = v.snippet?.description ?? "";
//         const publishedAt = v.snippet?.publishedAt ?? undefined;

//         if (!matchKeyword(title, description, q, inDesc)) continue;
//         if (!inRangeISO(publishedAt, from, to)) continue;

//         rows.push({
//           videoId: v.id,
//           title,
//           description,
//           publishedAt,
//           views: v.statistics?.viewCount ? Number(v.statistics.viewCount) : undefined,
//           likes: v.statistics?.likeCount ? Number(v.statistics.likeCount) : undefined,
//           comments: v.statistics?.commentCount ? Number(v.statistics.commentCount) : undefined,
//           estimatedRevenue: null,
//           rpm: null,
//           monetizedPlaybacks: null,
//         });
//       }
//     }

//     rows.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));

//     return NextResponse.json({
//       rows,
//       debug: {
//         want: WANT,
//         q: q ?? null,
//         inDesc,
//         from: from ? from.toISOString() : null,
//         to: to ? to.toISOString() : null,
//         gotPublicProcessedIds: finalIds.length,
//         gotRows: rows.length,
//         uniqRows: new Set(rows.map((r) => r.videoId)).size,
//         pagesScanned: pages,
//         batches: batches.length,
//       },
//     });
//   } catch (e: any) {
//     return NextResponse.json(
//       { error: "SERVER_ERROR", message: e?.message ?? String(e) },
//       { status: 500 }
//     );
//   }
// }


import { NextResponse } from "next/server";
import { google } from "googleapis";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/options";

export const runtime = "nodejs";

type Row = {
  videoId: string;
  title: string;
  description?: string;
  publishedAt?: string;
  views?: number;
  likes?: number;
  comments?: number;
  estimatedRevenue?: number | null;
  rpm?: number | null;
  monetizedPlaybacks?: number | null;
};

const WANT = 500;

function chunk<T>(arr: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

function parseDateLike(s: string | null): Date | null {
  if (!s) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(`${s}T00:00:00.000Z`);
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function inRangeISO(publishedAt: string | undefined, from: Date | null, to: Date | null) {
  if (!from && !to) return true;
  if (!publishedAt) return false;
  const d = new Date(publishedAt);
  if (isNaN(d.getTime())) return false;
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
}

function matchKeyword(title: string, description: string | undefined, q: string | null, inDesc: boolean) {
  if (!q) return true;
  const kw = q.trim().toLowerCase();
  if (!kw) return true;
  const t = (title ?? "").toLowerCase();
  if (!inDesc) return t.includes(kw);
  const desc = (description ?? "").toLowerCase();
  return t.includes(kw) || desc.includes(kw);
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const q = url.searchParams.get("q");
    const inDesc = url.searchParams.get("inDesc") !== "0";
    const from = parseDateLike(url.searchParams.get("from"));
    const toRaw = parseDateLike(url.searchParams.get("to"));
    const to =
      toRaw && /^\d{4}-\d{2}-\d{2}$/.test(url.searchParams.get("to") ?? "")
        ? new Date(toRaw.getTime() + 24 * 60 * 60 * 1000 - 1)
        : toRaw;

    const session: any = await getServerSession(authOptions as any);
    const accessToken = session?.accessToken as string | undefined;

    if (!accessToken) {
      return NextResponse.json({ error: "NOT_SIGNED_IN" }, { status: 401 });
    }
const CHANNEL_ID = "UC5uDVXCTLx1RUgWItSTb57A"; // JRP Television :contentReference[oaicite:1]{index=1}

    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });
    const youtube = google.youtube({ version: "v3", auth });

    const ch = await youtube.channels.list({
      part: ["contentDetails"],
  id: [CHANNEL_ID],
      maxResults: 1,
    });

    const uploadsPlaylistId = ch.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsPlaylistId) {
      return NextResponse.json({ error: "CHANNEL_NOT_FOUND" }, { status: 400 });
    }

    // 1) playlist から videoId を集めるだけ（public判定は後段でまとめてやる）
    const idsAll: string[] = [];
    let pageToken: string | undefined = undefined;
    let pages = 0;
    const MAX_PAGES = 200;

    while (idsAll.length < WANT && pages < MAX_PAGES) {
      pages++;
      const pl = await youtube.playlistItems.list({
        part: ["contentDetails"],
        playlistId: uploadsPlaylistId,
        maxResults: 50,
        pageToken,
      });

      const ids =
        (pl.data.items ?? [])
          .map((it) => it.contentDetails?.videoId)
          .filter(Boolean) as string[];

      if (!ids.length) break;

      idsAll.push(...ids);
      pageToken = pl.data.nextPageToken ?? undefined;
      if (!pageToken) break;
    }

    // 2) 重複排除して先頭WANT
    const finalIds = Array.from(new Set(idsAll)).slice(0, WANT);

    if (!finalIds.length) {
      return NextResponse.json({
        rows: [] as Row[],
        debug: { want: WANT, gotIds: 0, pagesScanned: pages },
      });
    }

    // 3) まとめて status/snippet/statistics を取得 → ここで public/processed を判定
    const rows: Row[] = [];
    const batches = chunk(finalIds, 50);

    for (const ids of batches) {
      const res = await youtube.videos.list({
        part: ["snippet", "statistics", "status"],
        id: ids,
        maxResults: 50,
      });

      for (const v of res.data.items ?? []) {
        if (!v.id) continue;

        if (v.status?.privacyStatus !== "public") continue;
        if (v.status?.uploadStatus !== "processed") continue;

        const title = v.snippet?.title ?? "";
        const description = v.snippet?.description ?? "";
        const publishedAt = v.snippet?.publishedAt ?? undefined;

        if (!matchKeyword(title, description, q, inDesc)) continue;
        if (!inRangeISO(publishedAt, from, to)) continue;

        rows.push({
          videoId: v.id,
          title,
          description,
          publishedAt,
          views: v.statistics?.viewCount ? Number(v.statistics.viewCount) : undefined,
          likes: v.statistics?.likeCount ? Number(v.statistics.likeCount) : undefined,
          comments: v.statistics?.commentCount ? Number(v.statistics.commentCount) : undefined,
          estimatedRevenue: null,
          rpm: null,
          monetizedPlaybacks: null,
        });
      }
    }

    rows.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));

    return NextResponse.json({
      rows,
      debug: {
        want: WANT,
        q: q ?? null,
        inDesc,
        from: from ? from.toISOString() : null,
        to: to ? to.toISOString() : null,
        gotIds: finalIds.length,
        gotRows: rows.length,
        uniqRows: new Set(rows.map((r) => r.videoId)).size,
        pagesScanned: pages,
        batches: batches.length,
      },
    });
  } catch (e: any) {
    return NextResponse.json(
      { error: "SERVER_ERROR", message: e?.message ?? String(e) },
      { status: 500 }
    );
  }
}