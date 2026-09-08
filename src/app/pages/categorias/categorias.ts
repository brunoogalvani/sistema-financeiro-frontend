import { Component, inject, signal } from '@angular/core';
import { CategoriasService, Category } from '../../core/services/categorias.service';

@Component({
  selector: 'app-categorias',
  imports: [],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css',
})
export class Categorias {

  private categoryService = inject(CategoriasService);
  categorias = signal<Category[]>([]);

  ngOnInit() {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        console.log(response)
        this.categorias.set(response.data);
      },
      error: (error) => {
        console.log(error)
      }
    })
  }
}
