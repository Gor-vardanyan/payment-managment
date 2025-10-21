"use client";

import { useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { BookProduct, ProductCategory } from "@/types";
import Pagination from "@/components/ui/pagination";
import { useProductsStore } from "@/store";

export default function ProductListingPage() {
  const params = useParams();
  const searchParams = useSearchParams();

  const category = params.product as string;
  const query = searchParams.get("q") || "";
  const pageParam = searchParams.get('page');
  const currentPage = pageParam ? parseInt(pageParam, 10) : 1;

  const { 
    products, 
    isLoading, 
    error, 
    pagination, 
    fetchProducts 
  } = useProductsStore();

  useEffect(() => {
    fetchProducts(query || 'popular', currentPage);
  }, [query, currentPage, fetchProducts]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-4 capitalize">{category}</h1>
      </div>

      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-12 w-12 text-indigo-600 animate-spin" />
        </div>
      )}

      {error && (
        <div className="bg-red-50 p-4 rounded-md mb-6">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {!isLoading && products.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">
            No products found. Try a different search term.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <Link
            href={`/${category}/${product.id}`}
            key={product.id}
            className="group"
          >
            <div className="border rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
              <div className="relative h-48 w-full bg-gray-100">
                {/* {product.imageUrl && (
                  <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    className="object-contain"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    loading="lazy"
                  />
                )} */}
              </div>
              <div className="p-4">
                <h3 className="font-medium text-gray-800 group-hover:text-indigo-600 line-clamp-1 transition-colors">
                  {product.name}
                </h3>
                {category === ProductCategory.books && (
                  <p className="text-sm text-gray-600 mt-1">
                    {(() => {
                      const bookProduct = product as BookProduct;
                      const authors = bookProduct.author_name;
                      return authors && authors.length > 0
                        ? authors[0]
                        : "Unknown Author";
                    })()}
                  </p>
                )}
                <p className="mt-2 font-bold text-indigo-600">
                  ${product.price.toFixed(2)}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {pagination.totalPages > 0 && (
        <div className="mt-8">
          <Pagination 
            currentPage={pagination.page} 
            totalPages={pagination.totalPages} 
          />
          {pagination.total > 0 && (
            <div className="text-center mt-2 text-sm text-gray-600">
              {pagination.total} items found
            </div>
          )}
        </div>
      )}
    </div>
  );
}
