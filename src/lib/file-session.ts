"use server";

import fs from 'fs';
import path from 'path';
import { cookies } from 'next/headers';
import { randomUUID } from 'crypto';

// Define the session data structure
export interface Session {
  id: string;
  userId: string;
  createdAt: string; // ISO date string
};

// Directory for storing session data
const DATA_DIR = path.join(process.cwd(), 'src', 'lib', 'data');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');

// Make sure the data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize sessions file if it doesn't exist
if (!fs.existsSync(SESSIONS_FILE)) {
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify({}), 'utf8');
}

// Cookie name for the session
const COOKIE_NAME = 'user_brownie_session';

/**
 * Read all sessions from the file
 */
function readSessions(): Record<string, Session> {
  try {
    const data = fs.readFileSync(SESSIONS_FILE, 'utf8');
    return JSON.parse(data) || {};
  } catch (error) {
    console.error('Error reading sessions file:', error);
    return {};
  }
}

/**
 * Write sessions to the file
 */
function writeSessions(sessions: Record<string, Session>): void {
  try {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing sessions file:', error);
  }
}

/**
 * Create a new session for a user
 */
export async function createSession(userId: string): Promise<string> {
  const sessionId = randomUUID();
  const session: Session = {
    id: sessionId,
    userId,
    createdAt: new Date().toISOString()
  };

  // Read current sessions
  const sessions = readSessions();
  
  // Add new session
  sessions[sessionId] = session;
  
  // Write back to file
  writeSessions(sessions);

  // Set cookie
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, sessionId, {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
  });

  return sessionId;
}

/**
 * Get the current session based on cookie
 */
export async function getSession(): Promise<Session | null> {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get(COOKIE_NAME)?.value;
    
    if (!sessionId) {
      return null;
    }

    const sessions = readSessions();
    return sessions[sessionId] || null;
  } catch (error) {
    console.error('Error getting session:', error);
    return null;
  }
}

/**
 * Destroy the current session
 */
export async function destroySession(): Promise<void> {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get(COOKIE_NAME)?.value;
    
    if (sessionId) {
      const sessions = readSessions();
      delete sessions[sessionId];
      writeSessions(sessions);
    }
    
    cookieStore.delete(COOKIE_NAME);
  } catch (error) {
    console.error('Error destroying session:', error);
  }
}

/**
 * Get a specific session by ID (for debugging or admin purposes)
 */
export async function getSessionById(sessionId: string): Promise<Session | null> {
  const sessions = await readSessions();
  return sessions[sessionId] || null;
}