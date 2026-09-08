import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../environments/environment';

interface CategoryResponse {
  success: boolean;
  message: string;
  data: Category[]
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
    return this.http.get<CategoryResponse>(this.apiUrl);
  }
}
