import { IronSessionOptions, getIronSession } from "iron-session";
import { cookies } from "next/headers";

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export const sessionOptions: IronSessionOptions = {
  password: process.env.SESSION_SECRET || "super-secret-password-change-this",
  cookieName: "britrack_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
  },
};

export async function getSession() {
  const session = await getIronSession<SessionUser>(cookies(), sessionOptions);
  return session;
}
