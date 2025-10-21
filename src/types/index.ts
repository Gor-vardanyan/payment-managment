// Centralized type definitions for the application


/**
 * Auth User interface - Client-safe user data
 */
export interface AuthUser {
  id: string;
  email: string;
  name: string;
}


/**
 * Product Category Type
 */
export enum ProductCategory {
  books = 'books',
}

/**
 * Base Product interface
 */
export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  description?: string;
  imageUrl?: string;
}

/**
 * Book Product interface with additional book-specific properties
 */
export interface BookProduct extends Product {
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
}

/**
 * Transaction interface for payment history
 */
export interface Transactions {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  date: Date;
  collectionLength: number;
  productData: Product[];
  description?: string;
}

/**
 * Full user model with sensitive data (server-side)
 */
export interface User {
  id: string;
  email: string;
  name: string;
  balance: number;
  passwordHash: string;
  transactions: Transactions[];
}