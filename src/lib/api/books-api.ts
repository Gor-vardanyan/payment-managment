import { z as zod } from 'zod';
import { getRandomInt } from '../utils';
import { BookProduct, ProductCategory } from '@/types';

const OpenLibraryBookSchema = zod.object({
  key: zod.string(),
  title: zod.string(),
  author_name: zod.array(zod.string()).optional(),
  cover_i: zod.number().optional(),
  first_publish_year: zod.number().optional(),
  number_of_pages_median: zod.number().optional(),
  subject: zod.array(zod.string()).optional(),
});

type OpenLibraryBook = zod.infer<typeof OpenLibraryBookSchema>;

const OpenLibraryResponseSchema = zod.object({
  numFound: zod.number(),
  start: zod.number(),
  docs: zod.array(OpenLibraryBookSchema),
});

export class BooksAPI {
  private baseUrl = 'https://openlibrary.org/search.json';
  
  async getByQuery(query: string, page: number = 1, limit: number = 20): Promise<{
    data: BookProduct[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    try {
      const offset = (page - 1) * limit;
      const url = `${this.baseUrl}?q=${encodeURIComponent(query)}&offset=${offset}&limit=${limit}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      const responseData = await response.json();
      const parsed = OpenLibraryResponseSchema.safeParse(responseData);

      if (!parsed.success) {
        console.error('Failed to parse OpenLibrary response:', parsed.error);
        throw new Error('Invalid data received from API');
      }
      
      const data = parsed.data.docs.map(book => this.transformToProduct(book));
      const total = parsed.data.numFound;
      const totalPages = Math.ceil(total / limit);
      
      return {
        data,
        total,
        page,
        totalPages
      };
    } catch (error) {
      console.error('Error fetching books by query:', error);
      return {
        data: [],
        total: 0,
        page: page,
        totalPages: 0
      };
    }
  }
  
  async getById(id: string): Promise<BookProduct | null> {
    try {
      const workId = id.startsWith('/works/') ? id : `/works/${id}`;
      
      const response = await fetch(`https://openlibrary.org${workId}.json`);
      
      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }
      
      const bookData = await response.json();
      
      let coverImage: number | undefined;
      if (bookData.covers && bookData.covers.length > 0) {
        coverImage = bookData.covers[0];
      }
      
      let authorNames: string[] = ["Unknown Author"];
      if (bookData.authors && bookData.authors.length > 0) {
        try {
          const authorResponse = await fetch(`https://openlibrary.org${bookData.authors[0].author.key}.json`);
          if (authorResponse.ok) {
            const authorData = await authorResponse.json();
            authorNames = [authorData.name];
          }
        } catch (e) {
          console.error('Error fetching author:', e);
        }
      }
      
      const book: BookProduct = {
        id: workId,
        name: bookData.title,
        category: ProductCategory.books,
        price: getRandomInt(5, 50), // Random price between $5 and $50
        description: bookData.description?.value || bookData.description || 'No description available',
        imageUrl: coverImage ? `https://covers.openlibrary.org/b/id/${coverImage}-L.jpg` : undefined,
        author_name: authorNames,
        first_publish_year: bookData.first_publish_year,
      };
      
      return book;
    } catch (error) {
      console.error(`Error fetching book with ID ${id}:`, error);
      return null;
    }
  }
  
  private transformToProduct(book: OpenLibraryBook): BookProduct {
    const idMatch = book.key.match(/\/works\/(.+)/);
    const id = idMatch ? idMatch[1] : book.key;
    
    return {
      id: id,
      name: book.title,
      category: ProductCategory.books,
      price: getRandomInt(5, 50), // Random price between $5 and $50
      description: book.subject?.slice(0, 3).join(', ') || 'No description available',
      imageUrl: book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` : undefined,
      author_name: book.author_name,
      cover_i: book.cover_i,
      first_publish_year: book.first_publish_year,
    };
  }
}