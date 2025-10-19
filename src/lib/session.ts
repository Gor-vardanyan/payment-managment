"use server";

import { cookies } from 'next/headers'
import { randomUUID } from 'crypto'

type Session = {
  userId: string
  createdAt: Date
};

// active sessions are stored in-memory here per compilation
// in real cases this would be in a database
const sessions = new Map<string, Session>();

const COOKIE_NAME = 'user_brownie_session';

export async function createSession(userId: string) {
  const id = randomUUID();
  sessions.set(id, { userId, createdAt: new Date() });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, id, {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
  });

  return id;
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const id = cookieStore.get(COOKIE_NAME)?.value;
  if (!id) {
    return null;
  }
  return sessions.get(id) || null;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const id = cookieStore.get(COOKIE_NAME)?.value;
  if (id) {
    sessions.delete(id);
  }
  cookieStore.delete(COOKIE_NAME);
}
