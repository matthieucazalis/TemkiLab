import type { NextAuthConfig } from "next-auth";

const AUTH_PAGES = ["/login", "/register"];
const OPEN_PATHS = [
  "/invite",
  "/forgot-password",
  "/reset-password",
  "/legal",
  // l'API répond 401 en JSON
  "/api/v1",
  "/api-docs",
];

export const authConfig = {
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const path = nextUrl.pathname;

      // accueil ouvert à tous
      if (path === "/") return true;

      // pages ouvertes à tous
      if (OPEN_PATHS.some((p) => path === p || path.startsWith(`${p}/`)))
        return true;

      // pages de connexion inutiles si connecté
      if (AUTH_PAGES.some((p) => path === p || path.startsWith(`${p}/`))) {
        return isLoggedIn ? Response.redirect(new URL("/", nextUrl)) : true;
      }

      // le reste exige une session
      return isLoggedIn;
    },
    jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id as string;
      return session;
    },
  },
} satisfies NextAuthConfig;
