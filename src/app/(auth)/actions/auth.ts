"use server";

import { redirect } from "next/navigation";
import { hashSync, compareSync } from 'bcryptjs'
import { revalidatePath } from "next/cache";
import { createSession } from "@/lib/session";
import { users } from "@/lib/user";

export async function signup(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    throw new Error('Email and password are required');
  }

  const emailExists = [...users.values()].some(u => u.email === email);
  if (emailExists) {
    throw new Error('Email already registered');
  }

  const id = crypto.randomUUID();
  const user = {
    id,
    email,
    passwordHash: hashSync(password, 10),
    transactions: [],
  }

  users.set(id, user);
  revalidatePath('/login');
  redirect('/login');
}

export async function login(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    throw new Error('Email and password are required');
  };

  const user = [...users.values()].find(u => u.email === email);
  if (!user || !compareSync(password, user.passwordHash)) {
    throw new Error('Invalid credentials');
  };

  await createSession(user.id);
  revalidatePath('/');
  redirect('/');
}