import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: "/auth/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }
        const normalizedEmail = credentials.email.trim().toLowerCase();
        const user = await prisma.user.findUnique({
          where: { email: normalizedEmail },
          include: { providerProfile: true },
        });
        if (!user) return null;

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          locality: user.locality ?? "Koramangala",
          providerId: user.providerProfile?.id ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "CUSTOMER";
        token.locality = (user as { locality?: string }).locality ?? "Koramangala";
        token.providerId = (user as { providerId?: string | null }).providerId ?? null;
      }
      if (trigger === "update" && session) {
        if (session.name) token.name = session.name;
        if (session.locality) token.locality = session.locality;
        if (session.providerId !== undefined) token.providerId = session.providerId;
      }
      // Keep token ID aligned with DB if seed/reset recreated rows with same email
      if (token.email) {
        const dbUser = await prisma.user.findUnique({
          where: { email: token.email },
          include: { providerProfile: { select: { id: true } } },
        });
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.locality = dbUser.locality ?? "Koramangala";
          token.providerId = dbUser.providerProfile?.id ?? null;
          token.invalid = false;
        } else {
          token.id = "";
          token.invalid = true;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (token.invalid || !token.id) {
        return { ...session, user: undefined };
      }
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as string) ?? "CUSTOMER";
        session.user.locality = (token.locality as string) ?? "Koramangala";
        session.user.providerId = (token.providerId as string | null) ?? null;
      }
      return session;
    },
  },
};
