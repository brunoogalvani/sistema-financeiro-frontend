import { Component, inject, signal } from '@angular/core';
import { DespesasService, Expense } from '../../core/services/despesas.service';
import { FormsModule } from '@angular/forms';
import { Modal } from '../../components/modal/modal';

@Component({
  selector: 'app-despesas',
  imports: [FormsModule, Modal],
  templateUrl: './despesas.html',
  styleUrl: './despesas.css',
})
export class Despesas {

  private expenseService = inject(DespesasService);
  months = signal<string[]>([]);
  selectedMonth = signal<string>('');
  expenses = signal<Expense[]>([]);

  modalOpen = signal<'CREATE' | 'EDIT' | 'DELETE' | null>(null);
  selectedExpense = signal<Expense | null>(null);
  deleteType = signal<'SINGLE' | 'ALL_INSTALLMENTS' | null>(null);

  openCreateModal() {
    this.modalOpen.set('CREATE');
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

  ngOnInit() {
    this.expenseService.getAvailableMonths().subscribe({
      next: (response) => {
        const currentDate = new Date();
        const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

        const months = response.data.includes(currentMonth) ? response.data : [currentMonth, ...response.data];
        this.months.set(months);
        this.selectedMonth.set(currentMonth);

        this.loadExpenses(currentMonth);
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
          this.expenses.update(
            expenses => expenses.filter(expense => expense.id !== id)
          );

          this.closeModal();
        },
        error: (error) => {
          console.log(error);
        }
      })
    } else {
      this.expenseService.deleteInstallment(id).subscribe({
        next: () => {
          this.expenses.update(
            expenses => expenses.filter(expense => expense.installmentGroupId !== id)
          );

          this.closeModal();
        },
        error: (error) => {
          console.log(error);
        }
      })
    }
  }
}
