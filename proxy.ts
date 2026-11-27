// sacrament-meetings/proxy.ts
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/login", "/meetings/new", "/meetings/:id/edit"],
};