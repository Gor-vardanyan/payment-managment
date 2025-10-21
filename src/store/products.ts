import { getApiByCategory } from '@/lib/utils';
import { Product, ProductCategory } from '@/types';
import { create } from 'zustand';

interface PaginationState {
  page: number;
  totalPages: number;
  total: number;
}

interface ProductsState {
  products: Product[];
  currentCategory: ProductCategory;
  isLoading: boolean;
  error: string | null;
  pagination: PaginationState;
  currentQuery: string;

  setProducts: (products: Product[]) => void;
  setCurrentCategory: (category: ProductCategory) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  setPagination: (pagination: PaginationState) => void;
  setCurrentQuery: (query: string) => void;

  fetchProducts: (query?: string, page?: number) => Promise<void>;
  fetchProductById: (id: string) => Promise<Product | null>;

  getProductsByCategory: (category: ProductCategory) => Product[];
}

export const useProductsStore = create<ProductsState>((set, get) => ({
  products: [],
  currentCategory: ProductCategory.books,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    totalPages: 0,
    total: 0
  },
  currentQuery: 'popular',

  setProducts: (products) => set({ products }),
  setCurrentCategory: (category) => set({ currentCategory: category }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  setPagination: (pagination) => set({ pagination }),
  setCurrentQuery: (query) => set({ currentQuery: query }),

  fetchProducts: (() => {
    const cache = new Map();
    let lastFetchTime = 0;
    let pendingFetch: { key: string } | null = null;
    const cacheTTL = 5 * 60 * 1000;
    
    return async (query?: string, page?: number) => {
      const state = get();
      const category = state.currentCategory;

      if (!category) {
        set({ error: 'No category selected' });
        return;
      }

      const searchQuery = query !== undefined ? query : state.currentQuery;
      const currentPage = page !== undefined ? page : state.pagination.page;
      
      const cacheKey = `${category}:${searchQuery}:${currentPage}`;
      
      const currentData = state.products;
      const currentPagination = state.pagination;
      const currentQueryState = state.currentQuery;
      
      if (
        currentQueryState === searchQuery && 
        currentPagination.page === currentPage &&
        currentData.length > 0 &&
        Date.now() - lastFetchTime < cacheTTL
      ) {
        console.log(`Already showing data for: ${searchQuery}, page: ${currentPage}`);
        return;
      }
      
      // Check if we have a cached result that's still valid
      const cachedResult = cache.get(cacheKey);
      const now = Date.now();
      
      if (cachedResult && (now - cachedResult.timestamp) < cacheTTL) {
        console.log(`Using cached products for query: ${searchQuery}, page: ${currentPage}`);
        
        set({
          products: cachedResult.data,
          pagination: cachedResult.pagination,
          currentQuery: searchQuery,
          isLoading: false
        });
        return;
      }
      
      // If there's already a pending fetch for the same query, don't start another one
      if (pendingFetch && pendingFetch.key === cacheKey) {
        console.log(`Already fetching: ${searchQuery}, page: ${currentPage}`);
        return;
      }
      
      // Start a new fetch
      set({ isLoading: true, error: null });
      
      try {
        console.log(`Fetching products for query: ${searchQuery}, page: ${currentPage}`);
        
        // Create a reference to this fetch
        pendingFetch = { key: cacheKey };
        
        const api = getApiByCategory(category);
        const result = await api.getByQuery(searchQuery, currentPage, 20);
        
        // Clear the pending fetch
        pendingFetch = null;
        
        // Update last fetch time
        lastFetchTime = Date.now();
        
        // Store in cache
        cache.set(cacheKey, {
          timestamp: now,
          data: result.data,
          pagination: {
            page: result.page,
            totalPages: result.totalPages,
            total: result.total
          }
        });
        
        // Clean up cache if it gets too large (keep no more than 20 items)
        if (cache.size > 20) {
          // Convert to array to sort by timestamp
          const entries = Array.from(cache.entries());
          entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
          
          // Remove oldest entries
          for (let i = 0; i < entries.length - 20; i++) {
            cache.delete(entries[i][0]);
          }
        }

        set({
          products: result.data,
          pagination: {
            page: result.page,
            totalPages: result.totalPages,
            total: result.total
          },
          currentQuery: searchQuery,
          isLoading: false
        });
      } catch (err) {
        // Clear the pending fetch on error
        pendingFetch = null;
        
        console.error('Error fetching products:', err);
        set({
          error: 'Failed to load products. Please try again.',
          isLoading: false
        });
      }
    };
  })(),

  fetchProductById: (() => {
    // Create a closure to hold our product details cache
    const cache = new Map();
    const pendingFetches = new Map<string, Promise<Product | null>>();
    const cacheTTL = 10 * 60 * 1000; // 10 minutes in milliseconds
    
    return async (id: string) => {
      const state = get();
      const category = state.currentCategory;

      if (!category) {
        set({ error: 'No category selected' });
        return null;
      }
      
      // Create cache key
      const cacheKey = `${category}:${id}`;
      
      // Check if we have a cached result that's still valid
      const cachedResult = cache.get(cacheKey);
      const now = Date.now();
      
      if (cachedResult && (now - cachedResult.timestamp) < cacheTTL) {
        console.log(`Using cached product details for id: ${id}`);
        return cachedResult.data;
      }
      
      // Check if we already have a pending request for this product
      if (pendingFetches.has(cacheKey)) {
        console.log(`Reusing pending fetch for product: ${id}`);
        return pendingFetches.get(cacheKey);
      }
      
      try {
        console.log(`Fetching product details for id: ${id}`);
        
        // Create a new promise for this fetch and store it
        const fetchPromise = (async () => {
          const api = getApiByCategory(category);
          const product = await api.getById(id);
          
          // Store successful result in cache
          if (product) {
            cache.set(cacheKey, {
              timestamp: now,
              data: product
            });
            
            // Clean up cache if it gets too large (keep no more than 50 items)
            if (cache.size > 50) {
              // Convert to array to sort by timestamp
              const entries = Array.from(cache.entries());
              entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
              
              // Remove oldest entries
              for (let i = 0; i < entries.length - 50; i++) {
                cache.delete(entries[i][0]);
              }
            }
          }
          
          return product;
        })();
        
        // Store the promise so concurrent requests can reuse it
        pendingFetches.set(cacheKey, fetchPromise);
        
        // Get the result
        const result = await fetchPromise;
        
        // Clean up pending request after it completes
        pendingFetches.delete(cacheKey);
        
        return result;
      } catch (err) {
        // Clean up pending request on error
        pendingFetches.delete(cacheKey);
        
        console.error('Error fetching product by ID:', err);
        set({ error: 'Failed to load product details' });
        return null;
      }
    };
  })(),

  getProductsByCategory: (category) => {
    return get().products.filter(product => product.category === category);
  },
}));