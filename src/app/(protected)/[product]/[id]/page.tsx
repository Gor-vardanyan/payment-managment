'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, Loader2, ShoppingCart } from 'lucide-react';
import { Product, BookProduct } from '@/types';
import { useProductsStore, useBasketStore } from '@/store';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  
  const category = params.product as string;
  const id = params.id as string;
  
  const { 
    fetchProductById,
    setError 
  } = useProductsStore();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setLocalError] = useState<string | null>(null);
  
  useEffect(() => {
    async function fetchProductDetails() {
      setLoading(true);
      setLocalError(null);
      setError(null);
      
      try {
        const result = await fetchProductById(id);
        
        if (!result) {
          setLocalError('Product not found');
        } else {
          setProduct(result);
        }
      } catch (err) {
        console.error('Error fetching product:', err);
        setLocalError('Failed to load product details');
      } finally {
        setLoading(false);
      }
    }
    
    fetchProductDetails();
  }, [id, fetchProductById, setError]);

  const handleBack = () => {
    router.back();
  };

  const renderCategoryDetails = () => {
    if (!product) return null;
    
    switch (category) {
      case 'books':
        const bookProduct = product as BookProduct;
        return (
          <div className="space-y-2">
            {bookProduct.author_name && bookProduct.author_name.length > 0 && (
              <div>
                <span className="font-medium">Author: </span>
                <span>{bookProduct.author_name.join(', ')}</span>
              </div>
            )}
            {bookProduct.first_publish_year && (
              <div>
                <span className="font-medium">First Published: </span>
                <span>{bookProduct.first_publish_year}</span>
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
      </div>
    );
  }
  
  if (error || !product) {
    return (
      <div className="bg-red-50 p-6 rounded-lg text-center">
        <h2 className="text-xl font-medium text-red-600 mb-2">{error || 'Product not found'}</h2>
        <p className="text-red-600 mb-4">Unable to load the requested product.</p>
        <button
          onClick={handleBack}
          className="bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors"
        >
          Go Back
        </button>
      </div>
    );
  }
  
  return (
    <div>
      <button
        onClick={handleBack}
        className="inline-flex items-center mb-6 text-indigo-600 hover:text-indigo-800"
      >
        <ChevronLeft className="h-5 w-5 mr-1" />
        Back to {category.charAt(0).toUpperCase() + category.slice(1)}
      </button>
      
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="md:flex">
          <div className="md:w-1/3">
            <div className="relative h-80 md:h-full w-full bg-gray-100">
              
            </div>
          </div>
          
          <div className="md:w-2/3 p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">{product.name}</h1>
            
            <div className="text-xl font-bold text-indigo-600 mb-4">
              ${product.price.toFixed(2)}
            </div>
            
            {renderCategoryDetails()}
            
            <div className="mt-6">
              <h3 className="font-medium text-gray-800 mb-2">Description</h3>
              <p className="text-gray-600">{product.description || 'No description available.'}</p>
            </div>
            
            <button 
              className="mt-6 w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 flex items-center justify-center gap-2"
              onClick={() => {
                const { addItem } = useBasketStore.getState();
                if (product) {
                  addItem(product);
                  toast.success('Product added to basket!');
                }
              }}
            >
              <ShoppingCart className="h-5 w-5" />
              Add to Basket
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
