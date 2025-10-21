import { NextResponse } from 'next/server';
import { getSession } from '@/lib/file-session';
import { getUserById, setUser } from '@/lib/file-user';
import { ProductCategory } from '@/types';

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
    const { id, name, price, productData, category = 'books' } = body;

    if (!id || !name || !price) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newBalance = user.balance - price;

    if (newBalance < 0) {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
    }

    const transaction = {
      id,
      name,
      category: category as ProductCategory,
      price,
      date: new Date(),
      collectionLength: Array.isArray(productData) ? productData.length : 1,
      productData: productData || [],
      description: `Purchase of ${name}`
    };

    user.balance = newBalance;
    user.transactions.push(transaction);
    
    setUser(user);

    return NextResponse.json({ 
      success: true,
      balance: newBalance,
      transaction: {
        id: transaction.id,
        name: transaction.name,
        price: transaction.price,
        date: transaction.date
      }
    });
  } catch (error) {
    console.error('Error processing transaction:', error);
    return NextResponse.json({ error: 'Failed to process transaction' }, { status: 500 });
  }
}