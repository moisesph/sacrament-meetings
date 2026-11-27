// sacrament-meetings/auth.ts
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { authConfig } from "./auth.config";

type BishopricUser = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
};

const sql = neon(process.env.DATABASE_URL!);

async function getUser(email: string): Promise<BishopricUser | undefined> {
  const rows = await sql`
    SELECT id, name, email, password_hash
    FROM bishopric_users
    WHERE email = ${email.toLowerCase()}
  `;

  return rows[0] as BishopricUser | undefined;
}

export const { auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsed = z
          .object({ email: z.email(), password: z.string().min(6) })
          .safeParse(credentials);

        if (!parsed.success) return null;

        const { email, password } = parsed.data;
        const user = await getUser(email);

        if (!user) return null;

        const passwordsMatch = await bcrypt.compare(password, user.password_hash);

        if (!passwordsMatch) return null;

        return { id: user.id, name: user.name, email: user.email };
      },
    }),
  ],
});