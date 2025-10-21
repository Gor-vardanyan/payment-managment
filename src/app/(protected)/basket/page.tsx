'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { BookProduct, ProductCategory, Transactions } from '@/types';
import { useBasketStore, usePaymentStore } from '@/store';
import { Trash2, Minus, Plus, CreditCard, ShoppingBag, ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function BasketPage() {
  const router = useRouter();
  const { items, removeItem, updateQuantity, clearBasket, getTotalPrice } = useBasketStore();
  const { balance, makePayment, error } = usePaymentStore();
  const [processingPayment, setProcessingPayment] = useState(false);
  
  const totalPrice = getTotalPrice();
  const formattedTotal = totalPrice.toFixed(2);
  
  const isBasketEmpty = items.length === 0;
  
  const hasEnoughBalance = balance >= totalPrice;
  
  const handleQuantityChange = (productId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateQuantity(productId, newQuantity);
  };
  const handleCheckout = async () => {
    if (isBasketEmpty) {
      toast.error('Your basket is empty');
      return;
    }
    
    if (!hasEnoughBalance) {
      toast.error('Insufficient balance for this purchase');
      return;
    }
    
    try {
      setProcessingPayment(true);
      
      const transaction: Omit<Transactions, 'id'> = {
        name: items.length === 1 
          ? items[0].name 
          : `Purchase of ${items.length} items`,
        category: ProductCategory.books,
        price: totalPrice,
        date: new Date(),
        collectionLength: items.length,
        productData: items.map(item => ({
          id: item.id,
          name: item.name,
          category: item.category,
          price: item.price,
          description: item.description,
          imageUrl: item.imageUrl,
          ...(item.category === ProductCategory.books && {
            author_name: (item as BookProduct).author_name,
            first_publish_year: (item as BookProduct).first_publish_year
          })
        })),
        description: `Purchase of ${items.length} ${items.length === 1 ? 'item' : 'items'} from the store`
      };
      
      const success = await makePayment(transaction, items);
      
      if (success) {
        toast.success('Payment successful!');
        clearBasket();
        router.push('/');
      } else {
        toast.error(error || 'Payment failed. Please try again.');
      }
    } catch (err) {
      console.error('Error processing payment:', err);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setProcessingPayment(false);
    }
  };
  
  return (
    <div className="container mx-auto px-4 pt-8">
      <h1 className="text-2xl font-bold mb-6">Your Basket</h1>
      
      {isBasketEmpty ? (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex flex-col items-center justify-center py-10 gap-4">
            <ShoppingBag className="h-16 w-16 text-gray-300" />
            <p className="text-gray-500 text-center">
              Your basket is empty. Add items from transactions or search for new books.
            </p>
            <button 
              onClick={() => router.push('/')}
              className="mt-4 flex items-center gap-2 text-indigo-600 font-medium"
            >
              <ArrowLeft size={16} />
              Continue Shopping
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6">
                <h2 className="text-lg font-semibold mb-4">
                  {items.length} {items.length === 1 ? 'Item' : 'Items'} in Your Basket
                </h2>
                
                <div className="divide-y">
                  {items.map(item => (
                    <div key={item.id} className="py-4 flex flex-col sm:flex-row items-start gap-4">
                      <div className="relative h-24 w-24 bg-gray-100 rounded-md flex-shrink-0">
                        {/* {item.imageUrl ? (
                          <Image 
                            src={item.imageUrl} 
                            alt={item.name}
                            fill
                            className="object-contain p-2"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <span className="text-gray-400">No image</span>
                          </div>
                        )} */}
                      </div>
                      
                      <div className="flex-grow">
                        <h3 className="font-medium text-gray-800">{item.name}</h3>
                        
                        {item.category === ProductCategory.books && (
                          <p className="text-sm text-gray-600 mt-1">
                            {(() => {
                              const bookProduct = item as BookProduct;
                              return bookProduct.author_name && bookProduct.author_name.length > 0
                                ? bookProduct.author_name[0]
                                : "Unknown Author";
                            })()}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between mt-2">
                          <div className="text-indigo-600 font-bold">
                            ${item.price.toFixed(2)}
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <div className="flex items-center border rounded-md">
                              <button 
                                onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                                className="px-2 py-1 text-gray-600 hover:bg-gray-100"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={14} />
                              </button>
                              <span className="px-4 py-1">
                                {item.quantity}
                              </span>
                              <button 
                                onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                                className="px-2 py-1 text-gray-600 hover:bg-gray-100"
                                aria-label="Increase quantity"
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                            
                            <button 
                              onClick={() => removeItem(item.id)}
                              className="text-red-500 hover:text-red-700"
                              aria-label="Remove item"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                        
                        <div className="text-sm text-gray-500 mt-2">
                          Subtotal: ${(item.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={clearBasket}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Clear basket
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span>${formattedTotal}</span>
                </div>
                
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-indigo-600">${formattedTotal}</span>
                  </div>
                  
                  <div className="mt-4 bg-green-50 p-3 rounded-md">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-700">Your Balance</span>
                      <span className="font-semibold">${balance.toFixed(2)}</span>
                    </div>
                    
                    {!hasEnoughBalance && (
                      <p className="mt-2 text-xs text-red-600">
                        You don&apos;t have enough balance for this purchase. 
                        Please add funds to your account.
                      </p>
                    )}
                  </div>
                  
                  <button
                    onClick={handleCheckout}
                    disabled={isBasketEmpty || !hasEnoughBalance || processingPayment}
                    className={`
                      w-full mt-6 py-3 px-4 rounded-md flex items-center justify-center gap-2 
                      ${(isBasketEmpty || !hasEnoughBalance || processingPayment) 
                        ? 'bg-gray-300 cursor-not-allowed' 
                        : 'bg-indigo-600 hover:bg-indigo-700'} 
                      text-white font-medium transition-colors
                    `}
                  >
                    {processingPayment ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <CreditCard size={18} />
                        Checkout Now
                      </>
                    )}
                  </button>
                  
                  <button 
                    onClick={() => router.push('/')}
                    className="w-full mt-3 py-2 px-4 border border-gray-300 rounded-md text-gray-700 flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
                  >
                    <ArrowLeft size={16} />
                    Continue Shopping
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
