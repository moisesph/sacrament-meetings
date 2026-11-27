import type { NextAuthConfig } from "next-auth";

// Routes only the bishopric can open: /meetings/new and /meetings/[id]/edit
function isProtectedPath(pathname: string) {
  return pathname === "/meetings/new" || /^\/meetings\/[^/]+\/edit\/?$/.test(pathname);
}

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = nextUrl;

      if (isProtectedPath(pathname)) {
        // false = send the visitor to /login
        return isLoggedIn;
      }

      if (pathname === "/login" && isLoggedIn) {
        // Already signed in, so skip the login page
        return Response.redirect(new URL("/meetings/new", nextUrl));
      }

      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
