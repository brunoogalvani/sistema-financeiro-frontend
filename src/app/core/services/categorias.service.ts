import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../environments/environment';

interface CategoryListResponse {
  success: boolean;
  message: string;
  data: Category[];
}

interface CategoryResponse {
  success: boolean;
  message: string;
  data: Category;
}

export interface Category {
  id: string;
  name: string;
}

@Injectable({
  providedIn: 'root',
})
export class CategoriasService {

  private http = inject(HttpClient);
  private apiUrl = `${enviroment.apiUrl}/categories`;

  getCategories() {
    return this.http.get<CategoryListResponse>(this.apiUrl);
  }

  createCategory(name: string) {
    return this.http.post<CategoryResponse>(this.apiUrl, { name });
  }

  editCategory(id:string, name: string) {
    return this.http.patch<CategoryResponse>(`${this.apiUrl}/${id}`, { name });
  }

  deleteCategory(id: string) {
    return this.http.delete<CategoryResponse>(`${this.apiUrl}/${id}`);
  }
}
