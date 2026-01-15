import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface Product {
  id?: number;
  itemName: string;
  description?: string | null;
  inStock: boolean;
  srNo?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductResponse {
  products: Product[];
  page: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  success?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly apiUrl = environment.apiUrl + '/products';

  constructor(private readonly http: HttpClient) {}

  getProducts(search: string = '', page: number = 1, limit: number = 10): Observable<ProductResponse> {
    const params: { [key: string]: string } = {};
    if (search) params['search'] = search;
    params['page'] = String(page);
    params['limit'] = String(limit);

    const options = {
      withCredentials: true,
      observe: 'body' as const,
      params,
    };

    return this.http.get<ProductResponse>(this.apiUrl, options);
  }

  addProduct(product: Product): Observable<Product> {
    const sanitizedProduct = this.sanitizeProduct(product);
    return this.http.post<Product>(this.apiUrl, sanitizedProduct, { withCredentials: true });
  }

  private sanitizeProduct(product: Product): Product {
    return {
      ...product,
      itemName: product.itemName?.trim() || '',
      description: product.description?.trim() || null
    };
  }

  updateProduct(id: number, product: Product): Observable<Product> {
    const sanitizedProduct = this.sanitizeProduct(product);
    return this.http.put<Product>(`${this.apiUrl}/${id}`, sanitizedProduct, { withCredentials: true });
  }

  deleteProduct(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`, { withCredentials: true });
  }
}
