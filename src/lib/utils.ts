import { RefObject } from "react";
import { BooksAPI } from "./api/books-api";
import { ProductCategory } from "@/types";

/**
 * Get the appropriate API instance based on the product category
 *
 * @param category The product category
 * @returns The API instance for the specified category
 */
export function getApiByCategory(category: ProductCategory) {
  switch (category) {
    case 'books':
      return new BooksAPI();
    default:
      throw new Error(`Unsupported product category: ${category}`);
  }
}

export function isValidCategory(category: ProductCategory): boolean {
  return ProductCategory[category] !== undefined;
}

/**
 * Generate a random integer between min and max (inclusive)
 * 
 * @param min Minimum value
 * @param max Maximum value
 * @returns Random integer
 */
export function getRandomInt(min: number, max: number): number {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const timeout: RefObject<NodeJS.Timeout | undefined> = { current: undefined };
/**
 * Creates a debounced execution of a function
 * 
 * @param func The function to debounce
 * @param delay The delay in milliseconds
 * @returns A debounced execution of the function
 */
export const debounce = (
  foo: () => void,
  delay = 500,
  timeoutRef = timeout,
) => {
  if (timeoutRef.current) {
    clearTimeout(timeoutRef.current);
  }
  timeoutRef.current = setTimeout(() => {
    foo();
  }, delay);
};