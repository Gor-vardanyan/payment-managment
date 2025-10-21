"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart, BookOpen, CreditCard, Wallet, User } from "lucide-react";
import SearchBar from "./ui/search";
import { useProductsStore, useBasketStore, usePaymentStore } from "@/store";
import { ProductCategory } from "@/types";

export default function Navbar() {
  const pathname = usePathname();
  const {
    products,
    currentQuery,
    currentCategory,
    setCurrentCategory,
    setCurrentQuery,
    fetchProducts
  } = useProductsStore();
  const { getTotalItems } = useBasketStore();
  const { balance } = usePaymentStore();

  const handleCategorySelect = (category: ProductCategory) => {
    if (category !== currentCategory) {
      setCurrentCategory(category);
    }
  };

  const handleSearch = (term: string) => {
    if (!currentCategory) return;

    setCurrentQuery(term || "popular");

    fetchProducts(term || "popular", 1);

    const params = new URLSearchParams();
    if (term) {
      params.set("query", term);
      params.set("page", "1");
    }
    console.log("products", products);
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-2.5 fixed w-full z-20 top-0 left-0">
      <div className="w-full flex flex-wrap gap-2 justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex justify-center items-center gap-2">
            <Wallet className="h-6 w-6 text-indigo-600" />
            <span className="self-center text-lg font-semibold whitespace-nowrap">
              Dashboard
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-green-50 rounded-full text-sm">
            <CreditCard className="h-4 w-4 text-green-600" />
            <span className="font-medium text-green-700">
              ${balance.toFixed(2)}
            </span>
          </div>
        </div>
        <div className="flex w-full justify-between gap-1">
          <div className="flex w-full flex-col gap-1">
            <SearchBar
              value={currentQuery}
              disabled={!currentCategory}
              onSearch={handleSearch}
            />
            <div
              className="flex w-auto flex-wrap items-center space-x-2 mr-4 py-2"
              style={{ scrollbarWidth: "none" }}
              role="radiogroup"
              aria-label="Product Categories"
            >
              <button
                onClick={() => handleCategorySelect(ProductCategory.books)}
                className={`flex items-center px-4 py-2 text-sm font-medium rounded-full transition-colors flex-shrink-0 ${
                  currentCategory === ProductCategory.books
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
                aria-checked={currentCategory === ProductCategory.books}
                role="radio"
                id="category-books"
                tabIndex={0}
              >
                <BookOpen className="mr-2 h-4 w-4" aria-hidden="true" />
                <span>Books</span>
              </button>

              {/* These are placeholders to show the UI with multiple categories */}
              <span
                className="flex items-center px-4 py-2 text-sm font-medium rounded-full transition-colors flex-shrink-0 bg-gray-100 text-gray-400 cursor-not-allowed opacity-70"
                title="Coming soon"
                aria-disabled="true"
              >
                <span>Music (Soon)</span>
              </span>
              <span
                className="flex items-center px-4 py-2 text-sm font-medium rounded-full transition-colors flex-shrink-0 bg-gray-100 text-gray-400 cursor-not-allowed opacity-70"
                title="Coming soon"
                aria-disabled="true"
              >
                <span>Movies (Soon)</span>
              </span>
            </div>
          </div>
          <div className="flex h-[38px]">
            <div className="flex space-x-4">
              <Link
                href="/basket"
                className={`px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1 ${
                  pathname.includes("/basket")
                    ? "bg-indigo-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <ShoppingCart className="h-4 w-4" />
                Basket{" "}
                {getTotalItems() > 0 && (
                  <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full">
                    {getTotalItems()}
                  </span>
                )}
              </Link>
              <Link
                href="/profile"
                className="px-3 py-2 rounded-md text-sm font-medium flex items-center gap-1"
              >
                <User className="inline-block h-4 w-4" />
                Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
