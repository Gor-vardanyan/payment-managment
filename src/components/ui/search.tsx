"use client";

import { useEffect, useState, useRef } from "react";
import { LoaderIcon, Search } from "lucide-react";
import { debounce } from "@/lib/utils";
import { useProductsStore } from "@/store";
import Image from "next/image";
import { useRouter } from "next/navigation";

interface SearchBarProps {
  value: string;
  onSearch: (term: string) => void;
  disabled?: boolean;
  placeholder?: string;
  button?: boolean;
}

export default function SearchBar({
  value,
  onSearch,
  disabled = false,
  placeholder = "Search by category...",
  button = false,
}: SearchBarProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { products, currentCategory } = useProductsStore();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (!button && searchTerm && searchTerm !== value) {
      setLoading(true);
      debounce(() => {
        onSearch(searchTerm);
        setShowResults(true);
      }, 300);
    }
    if (searchTerm === value) {
      setLoading(false);
    }
  }, [value, setLoading, searchTerm, onSearch, button]);

  const handleProductClick = (productId: string) => {
    setShowResults(false);
    router.push(`/${currentCategory}/${productId}`);
  };

  const handleViewAllResults = () => {
    setShowResults(false);
    router.push(`/${currentCategory}/?query=${encodeURIComponent(searchTerm)}/page=1`);
  };

  return (
    <div ref={searchRef} className="relative w-full">
      <div className="h-[38px]">
        <div
          className={`${
            button ? "hidden" : "flex"
          } absolute inset-y-0 left-0 items-center pl-3 pointer-events-none`}
        >
          <Search className="w-4 h-4 text-gray-500" aria-hidden="true" />
        </div>
        <input
          type="search"
          disabled={disabled}
          className={`block w-full p-2 pl-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500 ${
            disabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
          placeholder={placeholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onFocus={() => searchTerm && setShowResults(true)}
          aria-label="Search"
        />
        {isLoading && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            <LoaderIcon
              className="w-4 h-4 text-gray-500 animate-spin"
              aria-hidden="true"
            />
          </div>
        )}
        {button && (
          <button
            type="button"
            disabled={disabled}
            className="absolute inset-y-0 right-0 flex items-center pr-3"
            onClick={() => onSearch(searchTerm)}
          >
            <Search className="w-4 h-4 text-gray-500" aria-hidden="true" />
          </button>
        )}
      </div>

      {showResults && searchTerm && products.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white rounded-md shadow-lg max-h-96 overflow-y-auto border border-gray-200">
          <div className="p-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 px-2">
              Search Results
            </h3>
            <ul>
              {products.slice(0, 5).map((product) => (
                <li
                  key={product.id}
                  className="border-b border-gray-100 last:border-0"
                >
                  <button
                    onClick={() => handleProductClick(product.id)}
                    className="flex items-center w-full p-2 hover:bg-gray-50 rounded-md text-left"
                  >
                    <div className="h-10 w-10 flex-shrink-0 bg-gray-100 rounded relative overflow-hidden mr-3">
                      
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        ${product.price.toFixed(2)}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>

            {products.length > 5 && (
              <div className="mt-2 pt-2 border-t border-gray-100">
                <button
                  onClick={handleViewAllResults}
                  className="flex items-center justify-center w-full p-2 text-sm text-indigo-600 hover:bg-indigo-50 rounded-md"
                >
                  View all {products.length} results
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
