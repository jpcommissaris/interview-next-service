// https://next-auth.js.org/getting-started/example
import "server-only";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { eq } from "drizzle-orm";

// Next Auth JWT Strategy for Admin Login.
export const { handlers, auth } = NextAuth({
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        username: { type: "text" },
        password: { type: "password" },
      },
      async authorize(creds) {
        try {
          const username = (creds?.username ?? "")
            .toString()
            .toLowerCase()
            .trim();
          const password = (creds?.password ?? "").toString();

          if (!password || username !== "admin") return null;

          const existing = await db.query.users.findFirst({
            where: eq(users.username, username),
          });

          if (!existing) return null;

          const ok = await bcrypt.compare(password, existing.password);
          if (!ok) return null;

          return { id: existing.id, username: existing.username };
        } catch (e) {
          // For scope - gracefully handle all errors
          console.error(e);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.username = user.username;
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.id = token.sub!;
      if (session.user && token.username) {
        session.user.username = token.username as string;
      }
      return session;
    },
  },
});
