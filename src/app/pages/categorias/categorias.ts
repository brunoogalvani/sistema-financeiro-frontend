import { Component, inject, signal } from '@angular/core';
import { CategoriasService, Category } from '../../core/services/categorias.service';
import { FormsModule } from '@angular/forms';
import { Modal } from '../../components/modal/modal';

@Component({
  selector: 'app-categorias',
  imports: [FormsModule, Modal],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css',
})
export class Categorias {

  private categoryService = inject(CategoriasService);
  categories = signal<Category[]>([]);
  modalOpen = signal(false);
  editingCategoryId = signal<string | null>(null);

  categoryName = '';

  loading = signal(true);

  openCreateModal() {
    this.editingCategoryId.set(null);
    this.categoryName = '';
    this.modalOpen.set(true);
  }
  
  openEditModal(category: Category) {
    this.editingCategoryId.set(category.id);
    this.categoryName = category.name;
    this.modalOpen.set(true);
  }
  
  closeModal() {
    this.editingCategoryId.set(null);
    this.categoryName = '';
    this.modalOpen.set(false);
  }

  ngOnInit() {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        this.categories.set(response.data);
        this.loading.set(false);
      },
      error: (error) => {
        console.log(error);
        this.loading.set(false);
      }
    });
  }

  saveCategory() {
    const id = this.editingCategoryId();

    if (id) {

      this.categoryService.editCategory(id, this.categoryName).subscribe({
        next: (response) => {
          this.categories.update(categories => 
            categories.map(category => 
              category.id === id ? response.data : category
            )
          );

          this.closeModal();
        },
        error: (error) => {
          console.log(error)
        }
      })
    } else {

      this.categoryService.createCategory(this.categoryName).subscribe({
        next: (response) => {
          this.categories.update(categories => [...categories, response.data]);

          this.closeModal();
        },
        error: (error) => {
          console.log(error);
        }
      })
    }
  }

  deleteCategory(id: string) {
    this.categoryService.deleteCategory(id).subscribe({
      next: () => {
        this.categories.update(
          categories => categories.filter(category => category.id !== id)
        );
      },
      error: (error) => {
        console.log(error)
      }
    })
  }
}
