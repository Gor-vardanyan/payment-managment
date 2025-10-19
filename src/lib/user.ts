
export type User = {
  id: string;
  email: string;
  passwordHash: string;
  transactions: Record<string, any>[];
}
// registered users are stored in-memory here per compilation
// in real cases this would be in a database
export const users = new Map<string, User>();

export function getUserById(id: string) {
  return users.get(id) || null
}