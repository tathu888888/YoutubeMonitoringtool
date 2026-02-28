import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { authOptions } from "./options";


const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };

// const handler = NextAuth({
//   providers: [
//     GoogleProvider({
//       clientId: process.env.GOOGLE_CLIENT_ID!,
//       clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
//       authorization: {
//         params: {
//           // 重要：refresh_tokenを取る
//           access_type: "offline",
//           prompt: "consent",
//           response_type: "code",
//           scope: [
//             "openid",
//             "email",
//             "profile",
//             // YouTube Data API（読み取り）
//             "https://www.googleapis.com/auth/youtube.readonly",
//             // YouTube Analytics（読み取り）
//             "https://www.googleapis.com/auth/yt-analytics.readonly",
//             // 収益（monetary）
//             "https://www.googleapis.com/auth/yt-analytics-monetary.readonly",
//           ].join(" "),
//         },
//       },
//     }),
//   ],
//   session: { strategy: "jwt" },
//   callbacks: {
//     async jwt({ token, account }) {
//       if (account) {
//         token.accessToken = account.access_token;
//         token.refreshToken = account.refresh_token; // 初回のみ来ることが多い
//         token.expiresAt = account.expires_at;
//       }
//       return token;
//     },
//     async session({ session, token }) {
//       (session as any).accessToken = token.accessToken;
//       return session;
//     },
//   },
// });

// export { handler as GET, handler as POST };