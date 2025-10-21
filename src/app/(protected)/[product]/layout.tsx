'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useProductsStore } from '@/store';
import { useRouter } from 'next/navigation';
import { isValidCategory } from '@/lib/utils';
import { ProductCategory } from '@/types';

export default function ProductLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const params = useParams();
  const router = useRouter();
  const { setCurrentCategory } = useProductsStore();
  
  const category = params.product as ProductCategory;
  
  useEffect(() => {
    if (!isValidCategory(category)) {
      console.log('Invalid category, redirecting to dashboard');
      router.push('/');
      return;
    }
    
    setCurrentCategory(category);
    
  }, [category, router, setCurrentCategory]);

  return (
    <div className="container mx-auto px-4 py-8">
      {children}
    </div>
  );
}