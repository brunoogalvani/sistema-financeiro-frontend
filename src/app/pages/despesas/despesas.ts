import { Component, inject, signal } from '@angular/core';
import { DespesasService, Expense } from '../../core/services/despesas.service';
import { FormsModule } from '@angular/forms';
import { Modal } from '../../components/modal/modal';
import { CategoriasService, Category } from '../../core/services/categorias.service';

@Component({
  selector: 'app-despesas',
  imports: [FormsModule, Modal],
  templateUrl: './despesas.html',
  styleUrl: './despesas.css',
})
export class Despesas {

  private categoryService = inject(CategoriasService);
  private expenseService = inject(DespesasService);
  months = signal<string[]>([]);
  selectedMonth = signal<string>('');
  expenses = signal<Expense[]>([]);
  categories = signal<Category[]>([]);

  modalOpen = signal<'CREATE' | 'EDIT' | 'DELETE' | null>(null);
  selectedExpense = signal<Expense | null>(null);
  deleteType = signal<'SINGLE' | 'ALL_INSTALLMENTS' | null>(null);

  expenseName = '';
  expensePrice = 0;
  expenseCategory = '';
  expenseDate = '';
  expenseType: 'SINGLE' | 'INSTALLMENT' = 'SINGLE';
  expenseInstallments = 2;

  openCreateModal() {
    this.expenseName = '';
    this.expensePrice = 0;
    this.expenseCategory = '';
    this.expenseDate = '';
    this.expenseType = 'SINGLE';
    this.expenseInstallments = 2;

    this.modalOpen.set('CREATE');

    this.categoryService.getCategories().subscribe({
      next: (response) => {
        this.categories.set(response.data);
      },
      error: (error) => {
        console.log(error)
      }
    })
  }

  openEditModal(expense: Expense) {
    this.selectedExpense.set(expense);
    this.modalOpen.set('EDIT');
  }

  openDeleteModal(expense: Expense) {
    this.deleteType.set(expense.installmentGroupId ? null : 'SINGLE');
    this.selectedExpense.set(expense);
    this.modalOpen.set('DELETE');
  }

  closeModal() {
    this.modalOpen.set(null);
  }

  isExpenseValid() {
    const basicData =
      this.expenseName.trim() !== '' &&
      this.expensePrice > 0 &&
      this.expenseCategory !== '' &&
      this.expenseDate !== '';

    if (this.expenseType === 'SINGLE') {
      return basicData;
    }

    return basicData && this.expenseInstallments >= 2;
  }

  ngOnInit() {
    const currentDate = new Date();
    const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    
    this.selectedMonth.set(currentMonth);
    this.loadAvailableMonths();
  }

  loadAvailableMonths() {
    this.expenseService.getAvailableMonths().subscribe({
      next: (response) => {
        const currentDate = new Date();
        const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

        const months = response.data.includes(currentMonth) ? response.data : [currentMonth, ...response.data];
        this.months.set(months);

        if (!months.includes(this.selectedMonth())) {
          this.loadExpenses(currentMonth);
        } else {
          this.loadExpenses(this.selectedMonth());
        }
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  loadExpenses(month: string) {
    this.selectedMonth.set(month);

    this.expenseService.getExpenses(month).subscribe({
      next: (response) => {
        this.expenses.set(response.data);
      },
      error: (error) => {
        console.log(error);
      }
    })
  }

  createExpense() {
    if (!this.isExpenseValid()) {
      return;
    }

    if (this.expenseType === 'SINGLE') {

      this.expenseService.createExpense(
        this.expenseName,
        this.expensePrice,
        this.expenseCategory,
        this.expenseDate
      ).subscribe({
        next: () => {
          this.closeModal();
          this.loadAvailableMonths();
        },
        error: (error) => {
          console.log(error);
        }
      });

    } else {

      this.expenseService.createInstallment(
        this.expenseName,
        this.expensePrice,
        this.expenseCategory,
        this.expenseDate,
        this.expenseInstallments
      ).subscribe({
        next: () => {
          this.closeModal();
          this.loadAvailableMonths();
        },
        error: (error) => {
          console.log(error);
        }
      });

    }
  }

  confirmDelete() {
    const expense = this.selectedExpense();
    const type = this.deleteType();

    if (!expense || !type) {
      return;
    }

    if (type === 'SINGLE') {
      this.deleteExpense(expense.id, 'SINGLE');
    } else if (expense.installmentGroupId) {
      this.deleteExpense(expense.installmentGroupId, 'ALL_INSTALLMENTS');
    }
  }

  deleteExpense(id: string, deleteType: 'SINGLE' | 'ALL_INSTALLMENTS') {
    if (deleteType === 'SINGLE') {
      this.expenseService.deleteExpense(id).subscribe({
        next: () => {
          this.closeModal();
          this.loadAvailableMonths();
        },
        error: (error) => {
          console.log(error);
        }
      })
    } else {
      this.expenseService.deleteInstallment(id).subscribe({
        next: () => {
          this.closeModal();
          this.loadAvailableMonths();
        },
        error: (error) => {
          console.log(error);
        }
      })
    }
  }
}
