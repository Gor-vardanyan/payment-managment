"use server";

import fs from 'fs';
import path from 'path';
import { hashSync } from 'bcryptjs';
import { User } from '@/types';

// Directory for storing user data
const DATA_DIR = path.join(process.cwd(), 'src', 'lib', 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Make sure the data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize users file if it doesn't exist
if (!fs.existsSync(USERS_FILE)) {
  // Create default admin user
  const defaultUser: User = {
    id: 'admin-id',
    email: 'admin@mail.com',
    name: 'admin',
    balance: 500,
    passwordHash: hashSync('abcd1234', 10),
    transactions: []
  };

  const initialUsers: Record<string, User> = {
    'admin-id': defaultUser
  };

  fs.writeFileSync(USERS_FILE, JSON.stringify(initialUsers, null, 2), 'utf8');
}

/**
 * Read all users from the file
 */
function readUsers(): Record<string, User> {
  try {
    const data = fs.readFileSync(USERS_FILE, 'utf8');
    return JSON.parse(data) || {};
  } catch (error) {
    console.error('Error reading users file:', error);
    return {};
  }
}

/**
 * Write users to the file
 */
function writeUsers(users: Record<string, User>): void {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
  } catch (error) {
    console.error('Error writing users file:', error);
  }
}

/**
 * Get a user by ID
 */
export async function getUserById(id: string): Promise<User | null> {
  const users = await readUsers();
  return users[id] || null;
}

/**
 * Get a user by email
 */
export async function getUserByEmail(email: string): Promise<User | null> {
  const users = await readUsers();
  const userArray = Object.values(users);
  const user = userArray.find(u => u.email === email);
  return user || null;
}

/**
 * Save or update a user
 */
export async function setUser(user: User): Promise<void> {
  const users = await readUsers();
  users[user.id] = user;
  writeUsers(users);
}

/**
 * Get all users (for admin purposes)
 */
export async function getAllUsers(): Promise<User[]> {
  const users = await readUsers();
  return Object.values(users);
}

/**
 * Delete a user by ID
 */
export async function deleteUser(id: string): Promise<boolean> {
  const users = await readUsers();
  if (users[id]) {
    delete users[id];
    await writeUsers(users);
    return true;
  }
  return false;
}