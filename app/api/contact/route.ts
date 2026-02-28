import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email().max(200),
  message: z.string().min(1).max(4000),
  website: z.string().optional().or(z.literal("")),
});

// 超簡易レート制限（同一IP 1分3回まで）
// ※ サーバレスでは「軽い抑止」程度。強固にするならKV/Redis推奨。
const hits = new Map<string, { count: number; resetAt: number }>();

function mustEnv(key: string) {
  const v = process.env[key];
  if (!v) throw new Error(`Missing env: ${key}`);
  return v;
}

function getClientIp(req: Request) {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real;
  return "unknown";
}

function rateLimit(ip: string) {
  const now = Date.now();
  const windowMs = 60_000;
  const limit = 3;

  const cur = hits.get(ip);
  if (!cur || now > cur.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + windowMs });
    return { ok: true as const };
  }
  if (cur.count >= limit) {
    return { ok: false as const, retryAfterSec: Math.ceil((cur.resetAt - now) / 1000) };
  }
  cur.count += 1;
  hits.set(ip, cur);
  return { ok: true as const };
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rl = rateLimit(ip);
    if (!rl.ok) {
      return NextResponse.json(
        { ok: false, error: `送信回数が多すぎます。${rl.retryAfterSec}秒後に再試行してください。` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const { name, email, message, website } = schema.parse(body);

    // honeypot：botっぽいなら成功扱いで返す（相手に情報を与えない）
    if (website && website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const transporter = nodemailer.createTransport({
      host: mustEnv("SMTP_HOST"),
      port: Number(mustEnv("SMTP_PORT")),
      secure: mustEnv("SMTP_SECURE") === "true",
      auth: {
        user: mustEnv("SMTP_USER"),
        pass: mustEnv("SMTP_PASS"),
      },
    });

    const subject = `【INITIATION】${name} さんより`;
    const text = [
      `Name: ${name}`,
      `Email: ${email}`,
      `IP: ${ip}`,
      "",
      "Message:",
      message,
    ].join("\n");

    await transporter.sendMail({
      from: mustEnv("MAIL_FROM"),
      to: mustEnv("MAIL_TO"),
      replyTo: email,
      subject,
      text,
    });

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    const msg = typeof err?.message === "string" ? err.message : "送信に失敗しました。";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}