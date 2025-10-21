import { NextResponse } from 'next/server';
import { getSession } from '@/lib/file-session';
import { getUserById, setUser } from '@/lib/file-user';

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const user = await getUserById(session.userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  try {
    const body = await request.json();
    const { amount, action } = body;

    let newBalance = user.balance;
    if (action === 'add') {
      newBalance += amount;
    } else if (action === 'subtract') {
      newBalance -= amount;
    }

    user.balance = newBalance;

    setUser(user);

    return NextResponse.json({
      success: true,
      balance: newBalance,
    });
  } catch (error) {
    console.error('Error processing transaction:', error);
    return NextResponse.json({ error: 'Failed to process transaction' }, { status: 500 });
  }
}