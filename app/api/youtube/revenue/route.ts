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

// export async function GET() {
//   const session: any = await getServerSession(authOptions as any);
//   const accessToken = session?.accessToken as string | undefined;

//   if (!accessToken) {
//     return NextResponse.json({ error: "NOT_SIGNED_IN" }, { status: 401 });
//   }

//   const auth = new google.auth.OAuth2();
//   auth.setCredentials({ access_token: accessToken });

//   const youtube = google.youtube({ version: "v3", auth });
//   const ytAnalytics = google.youtubeAnalytics({ version: "v2", auth });

//   // 1) 自分のチャンネルID & uploads playlist
//   const ch = await youtube.channels.list({
//     part: ["id", "contentDetails"],
//     mine: true,
//     maxResults: 1,
//   });

//   const channelId = ch.data.items?.[0]?.id;
//   const uploadsPlaylistId = ch.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;

//   if (!channelId || !uploadsPlaylistId) {
//     return NextResponse.json({ error: "CHANNEL_NOT_FOUND" }, { status: 400 });
//   }

//   // 2) uploads playlist から最新動画ID（最大25）
//   const pl = await youtube.playlistItems.list({
//     part: ["contentDetails"],
//     playlistId: uploadsPlaylistId,
//     maxResults: 25,
//   });

//   const videoIds =
//     (pl.data.items ?? [])
//       .map((it) => it.contentDetails?.videoId)
//       .filter(Boolean) as string[];

//   if (!videoIds.length) {
//     return NextResponse.json({ rows: [] as Row[] });
//   }

//   // 3) Data API: snippet + statistics
//   const vids = await youtube.videos.list({
//     part: ["snippet", "statistics"],
//     id: videoIds,
//     maxResults: 25,
//   });

//   const baseRows: Row[] =
//     (vids.data.items ?? []).map((v) => ({
//       videoId: v.id!,
//       title: v.snippet?.title ?? "",
//       publishedAt: v.snippet?.publishedAt ?? undefined,
//       views: v.statistics?.viewCount ? Number(v.statistics.viewCount) : undefined,
//       likes: v.statistics?.likeCount ? Number(v.statistics.likeCount) : undefined,
//       comments: v.statistics?.commentCount ? Number(v.statistics.commentCount) : undefined,
//       estimatedRevenue: null,
//       rpm: null,
//       monetizedPlaybacks: null,
//     }));

//   // 4) Analytics API: 過去28日（取れない場合があるので try/catch）
//   const end = new Date();
//   const start = new Date();
//   start.setDate(end.getDate() - 28);
//   const toYMD = (d: Date) => d.toISOString().slice(0, 10);

//   const revenueMap = new Map<string, { estimatedRevenue?: number; rpm?: number; monetizedPlaybacks?: number }>();

//   try {
//     const report = await ytAnalytics.reports.query({
//       ids: `channel==${channelId}`,
//       startDate: toYMD(start),
//       endDate: toYMD(end),
//       metrics: "estimatedRevenue,rpm,monetizedPlaybacks",
//       dimensions: "video",
//       maxResults: 200,
//       sort: "-estimatedRevenue",
//     });

//     for (const r of report.data.rows ?? []) {
//       const vid = String(r[0]);
//       revenueMap.set(vid, {
//         estimatedRevenue: r[1] != null ? Number(r[1]) : undefined,
//         rpm: r[2] != null ? Number(r[2]) : undefined,
//         monetizedPlaybacks: r[3] != null ? Number(r[3]) : undefined,
//       });
//     }
//   } catch {
//     // 収益化/権限/指標非対応などで失敗しても、メタ+再生数は返す
//   }

//   const rows: Row[] = baseRows.map((r) => {
//     const rev = revenueMap.get(r.videoId);
//     return {
//       ...r,
//       estimatedRevenue: rev?.estimatedRevenue ?? null,
//       rpm: rev?.rpm ?? null,
//       monetizedPlaybacks: rev?.monetizedPlaybacks ?? null,
//     };
//   });

//   return NextResponse.json({ rows });
// }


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

// export async function GET() {
//   const session: any = await getServerSession(authOptions as any);
//   const accessToken = session?.accessToken as string | undefined;

//   if (!accessToken) {
//     return NextResponse.json({ error: "NOT_SIGNED_IN" }, { status: 401 });
//   }

//   const auth = new google.auth.OAuth2();
//   auth.setCredentials({ access_token: accessToken });

//   const youtube = google.youtube({ version: "v3", auth });
//   const ytAnalytics = google.youtubeAnalytics({ version: "v2", auth });

//   // 1) 自分のチャンネルID & uploads playlist
//   const ch = await youtube.channels.list({
//     part: ["id", "contentDetails"],
//     mine: true,
//     maxResults: 1,
//   });

//   const channelId = ch.data.items?.[0]?.id;
//   const uploadsPlaylistId = ch.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;

//   if (!channelId || !uploadsPlaylistId) {
//     return NextResponse.json({ error: "CHANNEL_NOT_FOUND" }, { status: 400 });
//   }

//   // 2) uploads playlist から最新動画ID（最大25）
//   const pl = await youtube.playlistItems.list({
//     part: ["contentDetails"],
//     playlistId: uploadsPlaylistId,
//     maxResults: 25,
//   });

//   const videoIds =
//     (pl.data.items ?? [])
//       .map((it) => it.contentDetails?.videoId)
//       .filter(Boolean) as string[];

//   if (!videoIds.length) {
//     return NextResponse.json({ rows: [] as Row[] });
//   }

//   // 3) Data API: snippet + statistics + status（←追加）
//   const vids = await youtube.videos.list({
//     part: ["snippet", "statistics", "status"], // ✅ status を追加
//     id: videoIds,
//     maxResults: 100,
//   });

//   // ✅ 限定/非公開/ドラフト(処理未完了など)を除外
//   const publicProcessedVideos =
//     (vids.data.items ?? []).filter((v) => {
//       const privacy = v.status?.privacyStatus;   // "public" | "unlisted" | "private"
//       const upload = v.status?.uploadStatus;     // "processed" など
//       return privacy === "public" && upload === "processed";
//     });

//   const baseRows: Row[] = publicProcessedVideos.map((v) => ({
//     videoId: v.id!,
//     title: v.snippet?.title ?? "",
//     publishedAt: v.snippet?.publishedAt ?? undefined,
//     views: v.statistics?.viewCount ? Number(v.statistics.viewCount) : undefined,
//     likes: v.statistics?.likeCount ? Number(v.statistics.likeCount) : undefined,
//     comments: v.statistics?.commentCount ? Number(v.statistics.commentCount) : undefined,
//     estimatedRevenue: null,
//     rpm: null,
//     monetizedPlaybacks: null,
//   }));

//   // 4) Analytics API: 過去28日（取れない場合があるので try/catch）
//   const end = new Date();
//   const start = new Date();
//   start.setDate(end.getDate() - 28);
//   const toYMD = (d: Date) => d.toISOString().slice(0, 10);

//   const revenueMap = new Map<string, { estimatedRevenue?: number; rpm?: number; monetizedPlaybacks?: number }>();

//   try {
//     const report = await ytAnalytics.reports.query({
//       ids: `channel==${channelId}`,
//       startDate: toYMD(start),
//       endDate: toYMD(end),
//       metrics: "estimatedRevenue,rpm,monetizedPlaybacks",
//       dimensions: "video",
//       maxResults: 200,
//       sort: "-estimatedRevenue",
//     });

//     for (const r of report.data.rows ?? []) {
//       const vid = String(r[0]);
//       revenueMap.set(vid, {
//         estimatedRevenue: r[1] != null ? Number(r[1]) : undefined,
//         rpm: r[2] != null ? Number(r[2]) : undefined,
//         monetizedPlaybacks: r[3] != null ? Number(r[3]) : undefined,
//       });
//     }
//   } catch {
//     // 収益化/権限/指標非対応などで失敗しても、メタ+再生数は返す
//   }

//   const rows: Row[] = baseRows.map((r) => {
//     const rev = revenueMap.get(r.videoId);
//     return {
//       ...r,
//       estimatedRevenue: rev?.estimatedRevenue ?? null,
//       rpm: rev?.rpm ?? null,
//       monetizedPlaybacks: rev?.monetizedPlaybacks ?? null,
//     };
//   });

//   return NextResponse.json({ rows });
// }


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

// const WANT = 25; // ← 欲しい件数（25/50などに変更OK）

// export async function GET() {
//   const session: any = await getServerSession(authOptions as any);
//   const accessToken = session?.accessToken as string | undefined;

//   if (!accessToken) {
//     return NextResponse.json({ error: "NOT_SIGNED_IN" }, { status: 401 });
//   }

//   const auth = new google.auth.OAuth2();
//   auth.setCredentials({ access_token: accessToken });

//   const youtube = google.youtube({ version: "v3", auth });
//   const ytAnalytics = google.youtubeAnalytics({ version: "v2", auth });

//   // 1) channelId & uploads playlist
//   const ch = await youtube.channels.list({
//     part: ["id", "contentDetails"],
//     mine: true,
//     maxResults: 1,
//   });

//   const channelId = ch.data.items?.[0]?.id;
//   const uploadsPlaylistId = ch.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;

//   if (!channelId || !uploadsPlaylistId) {
//     return NextResponse.json({ error: "CHANNEL_NOT_FOUND" }, { status: 400 });
//   }

//   // 2) uploads をページングして「公開＆処理済み」だけ WANT 件集める
//   const collectedIds: string[] = [];
//   let pageToken: string | undefined = undefined;

//   while (collectedIds.length < WANT) {
//     const pl = await youtube.playlistItems.list({
//       part: ["contentDetails"],
//       playlistId: uploadsPlaylistId,
//       maxResults: 50, // playlistItems は最大50
//       pageToken,
//     });

//     const ids =
//       (pl.data.items ?? [])
//         .map((it) => it.contentDetails?.videoId)
//         .filter(Boolean) as string[];

//     if (!ids.length) break;

//     // videos.list は最大50（idsが50以下ならOK）
//     const vids = await youtube.videos.list({
//       part: ["snippet", "statistics", "status"],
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
//     return NextResponse.json({ rows: [] as Row[] });
//   }

//   // 3) 収集したIDを Row の土台にする（公開＆処理済み）
//   const vids2 = await youtube.videos.list({
//     part: ["snippet", "statistics", "status"],
//     id: finalIds,
//     maxResults: 50,
//   });

//   const baseRows: Row[] = (vids2.data.items ?? [])
//     .filter((v) => v.status?.privacyStatus === "public" && v.status?.uploadStatus === "processed")
//     .map((v) => ({
//       videoId: v.id!,
//       title: v.snippet?.title ?? "",
//       publishedAt: v.snippet?.publishedAt ?? undefined,
//       views: v.statistics?.viewCount ? Number(v.statistics.viewCount) : undefined,
//       likes: v.statistics?.likeCount ? Number(v.statistics.likeCount) : undefined,
//       comments: v.statistics?.commentCount ? Number(v.statistics.commentCount) : undefined,
//       estimatedRevenue: null,
//       rpm: null,
//       monetizedPlaybacks: null,
//     }));

//   // 4) Analytics API（過去28日）
//   const end = new Date();
//   const start = new Date();
//   start.setDate(end.getDate() - 28);
//   const toYMD = (d: Date) => d.toISOString().slice(0, 10);

//   const revenueMap = new Map<string, { estimatedRevenue?: number; rpm?: number; monetizedPlaybacks?: number }>();

//   try {
//     const report = await ytAnalytics.reports.query({
//       ids: `channel==${channelId}`,
//       startDate: toYMD(start),
//       endDate: toYMD(end),
//       metrics: "estimatedRevenue,rpm,monetizedPlaybacks",
//       dimensions: "video",
//       maxResults: 200,
//       sort: "-estimatedRevenue",
//     });

//     for (const r of report.data.rows ?? []) {
//       const vid = String(r[0]);
//       revenueMap.set(vid, {
//         estimatedRevenue: r[1] != null ? Number(r[1]) : undefined,
//         rpm: r[2] != null ? Number(r[2]) : undefined,
//         monetizedPlaybacks: r[3] != null ? Number(r[3]) : undefined,
//       });
//     }
//   } catch {
//     // 収益APIが取れなくても表示は返す（必要ならエラー返しに変えられる）
//   }

//   const rows: Row[] = baseRows.map((r) => {
//     const rev = revenueMap.get(r.videoId);
//     return {
//       ...r,
//       estimatedRevenue: rev?.estimatedRevenue ?? null,
//       rpm: rev?.rpm ?? null,
//       monetizedPlaybacks: rev?.monetizedPlaybacks ?? null,
//     };
//   });

//   return NextResponse.json({
//     rows,
//     debug: { want: WANT, gotPublicProcessed: rows.length, scannedPages: pageToken ? "partial" : "end" },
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
//   for (let i = 0; i < arr.length; i += size) {
//     out.push(arr.slice(i, i + size));
//   }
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
//   const ytAnalytics = google.youtubeAnalytics({ version: "v2", auth });

//   // 1) uploads playlist
//   const ch = await youtube.channels.list({
//     part: ["id", "contentDetails"],
//     mine: true,
//     maxResults: 1,
//   });

//   const channelId = ch.data.items?.[0]?.id;
//   const uploadsPlaylistId = ch.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;

//   if (!channelId || !uploadsPlaylistId) {
//     return NextResponse.json({ error: "CHANNEL_NOT_FOUND" }, { status: 400 });
//   }

//   // 2) 公開＆processed動画を 500 件集める
//   const collectedIds: string[] = [];
//   let pageToken: string | undefined = undefined;
//   let pages = 0;
//   const MAX_PAGES = 200;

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

//     const vids = await youtube.videos.list({
//       part: ["status"],
//       id: ids,
//       maxResults: 50,
//     });

//     for (const v of vids.data.items ?? []) {
//       if (
//         v.status?.privacyStatus === "public" &&
//         v.status?.uploadStatus === "processed" &&
//         v.id
//       ) {
//         collectedIds.push(v.id);
//         if (collectedIds.length >= WANT) break;
//       }
//     }

//     pageToken = pl.data.nextPageToken ?? undefined;
//     if (!pageToken) break;
//   }

//   const finalIds = collectedIds.slice(0, WANT);
//   if (!finalIds.length) {
//     return NextResponse.json({ rows: [] });
//   }

//   // 3) snippet/statistics を取得（50件ずつ）
//   const rows: Row[] = [];
//   const videoBatches = chunk(finalIds, 50);

//   for (const ids of videoBatches) {
//     const res = await youtube.videos.list({
//       part: ["snippet", "statistics"],
//       id: ids,
//       maxResults: 50,
//     });

//     for (const v of res.data.items ?? []) {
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

//   // 4) 収益データ取得（Analyticsは最大200行）
//   const end = new Date();
//   const start = new Date();
//   start.setDate(end.getDate() - 28);
//   const toYMD = (d: Date) => d.toISOString().slice(0, 10);

//   const revenueMap = new Map<string, any>();

//   const analyticsBatches = chunk(finalIds, 200);

//   for (const batch of analyticsBatches) {
//     try {
//       const report = await ytAnalytics.reports.query({
//         ids: `channel==${channelId}`,
//         startDate: toYMD(start),
//         endDate: toYMD(end),
//         metrics: "estimatedRevenue,rpm,monetizedPlaybacks",
//         dimensions: "video",
//         filters: `video==${batch.join(",")}`,
//         maxResults: 200,
//       });

//       for (const r of report.data.rows ?? []) {
//         const vid = String(r[0]);
//         revenueMap.set(vid, {
//           estimatedRevenue: r[1] != null ? Number(r[1]) : null,
//           rpm: r[2] != null ? Number(r[2]) : null,
//           monetizedPlaybacks: r[3] != null ? Number(r[3]) : null,
//         });
//       }
//     } catch {
//       // 収益APIが取れない場合はスキップ
//     }
//   }

//   const merged: Row[] = rows.map((r) => {
//     const rev = revenueMap.get(r.videoId);
//     return {
//       ...r,
//       estimatedRevenue: rev?.estimatedRevenue ?? null,
//       rpm: rev?.rpm ?? null,
//       monetizedPlaybacks: rev?.monetizedPlaybacks ?? null,
//     };
//   });

//   return NextResponse.json({
//     rows: merged,
//     debug: {
//       want: WANT,
//       gotRows: merged.length,
//       pagesScanned: pages,
//       videoBatches: videoBatches.length,
//       analyticsBatches: analyticsBatches.length,
//     },
//   });
// }

import { NextResponse } from "next/server";
import { google } from "googleapis";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/options";

export const runtime = "nodejs";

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

const WANT = 500;

function chunk<T>(arr: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export async function GET() {
  try {
    const session: any = await getServerSession(authOptions as any);
    const accessToken = session?.accessToken as string | undefined;

    if (!accessToken) {
      return NextResponse.json({ error: "NOT_SIGNED_IN" }, { status: 401 });
    }

    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });

    const youtube = google.youtube({ version: "v3", auth });
    const ytAnalytics = google.youtubeAnalytics({ version: "v2", auth });

    // 1) channelId / uploads playlist
    const ch = await youtube.channels.list({
      part: ["id", "contentDetails"],
      mine: true,
      maxResults: 1,
    });

    const channelId = ch.data.items?.[0]?.id;
    const uploadsPlaylistId =
      ch.data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;

    if (!channelId || !uploadsPlaylistId) {
      return NextResponse.json({ error: "CHANNEL_NOT_FOUND" }, { status: 400 });
    }

    // 2) 公開＆processed動画を WANT 件集める
    const collectedIds: string[] = [];
    let pageToken: string | undefined = undefined;
    let pages = 0;

    // pagesを増やすほど遡れる（50件/ページ）
    const MAX_PAGES = 400; // 200だと足りないケースがあるので増やす

    while (collectedIds.length < WANT && pages < MAX_PAGES) {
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

      // status で public/processed を判定（限定・非公開・ドラフト除外）
      const statusRes = await youtube.videos.list({
        part: ["status"],
        id: ids,
        maxResults: 50,
      });

      for (const v of statusRes.data.items ?? []) {
        const privacy = v.status?.privacyStatus; // public|unlisted|private
        const upload = v.status?.uploadStatus;   // processed 等
        if (privacy === "public" && upload === "processed" && v.id) {
          collectedIds.push(v.id);
          if (collectedIds.length >= WANT) break;
        }
      }

      pageToken = pl.data.nextPageToken ?? undefined;
      if (!pageToken) break;
    }

    const finalIds = collectedIds.slice(0, WANT);
    if (!finalIds.length) {
      return NextResponse.json({
        rows: [] as Row[],
        debug: { want: WANT, gotPublicProcessedIds: 0, pagesScanned: pages },
      });
    }

    // 3) snippet/statistics（50件ずつ）
    const rows: Row[] = [];
    const videoBatches = chunk(finalIds, 50);

    for (const ids of videoBatches) {
      const res = await youtube.videos.list({
        part: ["snippet", "statistics"],
        id: ids,
        maxResults: 50,
      });

      for (const v of res.data.items ?? []) {
        rows.push({
          videoId: v.id!,
          title: v.snippet?.title ?? "",
          publishedAt: v.snippet?.publishedAt ?? undefined,
          views: v.statistics?.viewCount ? Number(v.statistics.viewCount) : undefined,
          likes: v.statistics?.likeCount ? Number(v.statistics.likeCount) : undefined,
          comments: v.statistics?.commentCount ? Number(v.statistics.commentCount) : undefined,
          estimatedRevenue: null,
          rpm: null,
          monetizedPlaybacks: null,
        });
      }
    }

    // 4) 収益（Analyticsは最大200行なので200件ずつ）
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 28);
    const toYMD = (d: Date) => d.toISOString().slice(0, 10);

    const revenueMap = new Map<string, { estimatedRevenue: number | null; rpm: number | null; monetizedPlaybacks: number | null }>();
    const analyticsBatches = chunk(finalIds, 200);

    const analyticsErrors: any[] = [];

    for (const batch of analyticsBatches) {
      try {
        const report = await ytAnalytics.reports.query({
          ids: `channel==${channelId}`,
          startDate: toYMD(start),
          endDate: toYMD(end),
          metrics: "estimatedRevenue,rpm,monetizedPlaybacks",
          dimensions: "video",
          filters: `video==${batch.join(",")}`, // ✅ 指定した動画だけ
          maxResults: 200,
        });

        for (const r of report.data.rows ?? []) {
          const vid = String(r[0]);
          revenueMap.set(vid, {
            estimatedRevenue: r[1] != null ? Number(r[1]) : null,
            rpm: r[2] != null ? Number(r[2]) : null,
            monetizedPlaybacks: r[3] != null ? Number(r[3]) : null,
          });
        }
      } catch (e: any) {
        // 握りつぶすと原因不明になるので debug に残す（レスポンスは返す）
        analyticsErrors.push({
          message: e?.message ?? String(e),
          code: e?.code,
          status: e?.response?.status,
          data: e?.response?.data,
        });
      }
    }

    const merged: Row[] = rows.map((r) => {
      const rev = revenueMap.get(r.videoId);
      return {
        ...r,
        estimatedRevenue: rev?.estimatedRevenue ?? null,
        rpm: rev?.rpm ?? null,
        monetizedPlaybacks: rev?.monetizedPlaybacks ?? null,
      };
    });

    return NextResponse.json({
      rows: merged,
      debug: {
        want: WANT,
        gotPublicProcessedIds: finalIds.length,
        gotRows: merged.length,
        pagesScanned: pages,
        videoBatches: videoBatches.length,
        analyticsBatches: analyticsBatches.length,
        revenueRowsFound: revenueMap.size,
        analyticsErrorsCount: analyticsErrors.length,
        analyticsErrors: analyticsErrors.slice(0, 2), // 多すぎると重いので先頭だけ
      },
    });
  } catch (e: any) {
    // ✅ これで「空レスポンス」が消える（必ずJSON）
    return NextResponse.json(
      { error: "SERVER_ERROR", message: e?.message ?? String(e) },
      { status: 500 }
    );
  }
}