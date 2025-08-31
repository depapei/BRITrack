import { SessionOptions, getIronSession } from "iron-session";
import { cookies } from "next/headers";

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "LEADER" | "MEMBER";
};

export type SessionData = {
  user?: SessionUser;
};

export const sessionOptions: SessionOptions = {
  cookieName: "britrack_session",
  password: process.env.SESSION_PASSWORD!, // Confirmed >= 32 chars
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return await getIronSession<SessionData>(cookieStore, sessionOptions);
}
