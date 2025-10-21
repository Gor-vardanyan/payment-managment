"use server";

import { redirect } from "next/navigation";
import { hashSync, compareSync } from 'bcryptjs'
import { revalidatePath } from "next/cache";
import { createSession } from "@/lib/file-session";
import { setUser, getUserByEmail } from "@/lib/file-user";

export async function signup(formData: FormData) {
  const balance = formData.get('balance') as string;
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  const existingUser = await getUserByEmail(email);
  if (existingUser) {
    throw new Error('Email already registered');
  }

  const id = crypto.randomUUID();
  const user = {
    id,
    name,
    balance: Number(balance),
    email,
    passwordHash: hashSync(password, 10),
    transactions: [],
  }

  setUser(user);
  revalidatePath('/login');
  redirect('/login');
}

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    throw new Error('Email and password are required');
  };

  const user = await getUserByEmail(email);
  if (!user || !compareSync(password, user.passwordHash)) {
    throw new Error('Invalid credentials');
  };

  await createSession(user.id);
  revalidatePath('/');
  redirect('/');
}