import { IronSessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { getIronSession } from "iron-session";


export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "LEADER" | "MEMBER";
};
export type SessionData = { user?: SessionUser };

export const sessionOptions: IronSessionOptions = {
  cookieName: "britrack_session",
  password: process.env.SESSION_PASSWORD!,
  cookieOptions: { secure: process.env.NODE_ENV === "production" },
};

export async function getSession() {
  // @ts-expect-error iron-session app router
  return await getIronSession<SessionData>(cookies(), sessionOptions);
}
