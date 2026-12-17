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
  modalOpen = signal<'CREATE' | 'EDIT' | 'DELETE' | null>(null);
  editingCategoryId = signal<string | null>(null);

  categoryName = '';

  screenLoading = signal(true);
  buttonLoading = signal(false);

  openCreateModal() {
    this.editingCategoryId.set(null);
    this.categoryName = '';
    this.modalOpen.set('CREATE');
  }
  
  openEditModal(category: Category) {
    this.editingCategoryId.set(category.id);
    this.categoryName = category.name;
    this.modalOpen.set('EDIT');
  }

  openDeleteModal(categoryId: string) {
    this.editingCategoryId.set(categoryId);
    this.modalOpen.set('DELETE');
  }
  
  closeModal() {
    this.editingCategoryId.set(null);
    this.categoryName = '';
    this.modalOpen.set(null);
  }

  ngOnInit() {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        this.categories.set(response.data);
        this.screenLoading.set(false);
      },
      error: (error) => {
        console.log(error);
        this.screenLoading.set(false);
      }
    });
  }

  saveCategory() {
    this.buttonLoading.set(true);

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
          this.buttonLoading.set(false);
        },
        error: (error) => {
          console.log(error)
          this.buttonLoading.set(false);
        }
      })
    } else {

      this.categoryService.createCategory(this.categoryName).subscribe({
        next: (response) => {
          this.categories.update(categories => [...categories, response.data]);

          this.closeModal();
          this.buttonLoading.set(false);
        },
        error: (error) => {
          console.log(error);
          this.buttonLoading.set(false);
        }
      })
    }
  }

  deleteCategory() {
    this.buttonLoading.set(true);
    
    const id = this.editingCategoryId();

    if (!id) return;

    this.categoryService.deleteCategory(id).subscribe({
      next: () => {
        this.categories.update(
          categories => categories.filter(category => category.id !== id)
        );
        this.closeModal();
        this.buttonLoading.set(false);
      },
      error: (error) => {
        console.log(error)
        this.closeModal();
        this.buttonLoading.set(false);
      }
    })
  }
}
