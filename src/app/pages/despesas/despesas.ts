import { Component, inject, signal, computed } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { DespesasService, Expense } from '../../core/services/despesas.service';
import { FormsModule } from '@angular/forms';
import { Modal } from '../../components/modal/modal';
import { CategoriasService, Category } from '../../core/services/categorias.service';
import { SharedMonthService } from '../../core/services/shared-month.service';

@Component({
  selector: 'app-despesas',
  imports: [FormsModule, Modal, CurrencyPipe],
  templateUrl: './despesas.html',
  styleUrl: './despesas.css',
})
export class Despesas {

  private categoryService = inject(CategoriasService);
  private expenseService = inject(DespesasService);
  private sharedMonthService = inject(SharedMonthService);
  months = signal<string[]>([]);
  selectedMonth = signal<string>('');
  expenses = signal<Expense[]>([]);
  categories = signal<Category[]>([]);

  screenLoading = signal(true);
  buttonLoading = signal(false);

  modalOpen = signal<'CREATE' | 'EDIT' | 'DELETE' | null>(null);
  selectedExpense = signal<Expense | null>(null);
  operationType = signal<'SINGLE' | 'ALL_INSTALLMENTS' | null>(null);

  expenseName = '';
  expensePrice = 0;
  expenseInstallmentTotalPrice = 0;
  expenseCategory = '';
  expenseDate = '';
  expenseType: 'SINGLE' | 'INSTALLMENT' = 'SINGLE';
  expenseInstallments = 2;
  totalExpenses = computed(() =>
    this.expenses().reduce(
      (total, expense) => total + expense.price,
      0
    )
  );

  openCreateModal() {
    this.expenseName = '';
    this.expensePrice = 0;
    this.expenseCategory = '';
    this.expenseDate = '';
    this.expenseType = 'SINGLE';
    this.expenseInstallments = 2;

    this.modalOpen.set('CREATE');
  }

  openEditModal(expense: Expense) {
    this.selectedExpense.set(expense);
    this.expenseName = expense.name;
    this.expensePrice = expense.price;
    this.expenseInstallmentTotalPrice = expense.installmentTotalPrice ?? 0;
    
    const category = this.categories().find(category => category.name === expense.categoryName);
    this.expenseCategory = category?.id ?? '';
    
    this.expenseDate = expense.date;
    this.expenseInstallments = expense.totalInstallments ?? 2;

    this.operationType.set('SINGLE');
    this.modalOpen.set('EDIT');
  }

  openDeleteModal(expense: Expense) {
    this.operationType.set(expense.installmentGroupId ? null : 'SINGLE');
    this.selectedExpense.set(expense);
    this.modalOpen.set('DELETE');
  }

  closeModal() {
    this.operationType.set(null);
    this.modalOpen.set(null);
  }

  formatDate(dateInput: string) {
    const [year, month, date] = dateInput.split('-');
    const formattedDate = new Date(Number(year), Number(month) - 1, Number(date)).toLocaleDateString('pt-BR');

    return formattedDate;
  }

  formatMonth(month: string) {
    const [year, monthNumber] = month.split('-');
    const date = new Date(Number(year), Number(monthNumber) - 1).toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });

    return date.charAt(0).toUpperCase() + date.slice(1);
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
    this.loadAvailableMonths();
    this.loadCategories();
  }

  loadAvailableMonths() {
    const previousMonth = this.selectedMonth();
    const sharedMonth = this.sharedMonthService.selectedMonth();

    this.expenseService.getAvailableMonths().subscribe({
      next: response => {
        const currentDate = new Date();
        const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

        const months = response.data.includes(currentMonth)
          ? response.data
          : [currentMonth, ...response.data];

        this.months.set(months);

        const monthToLoad =
          previousMonth && months.includes(previousMonth)
            ? previousMonth
            : sharedMonth && months.includes(sharedMonth)
              ? sharedMonth
              : currentMonth;

        this.sharedMonthService.clearMonth();

        this.loadExpenses(monthToLoad);
      },
      error: error => {
        console.log(error);
        this.screenLoading.set(false);
      }
    });
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        this.categories.set(response.data);
      },
      error: (error) => {
        console.log(error);
      }
    });
  }

  loadExpenses(month: string) {
    this.screenLoading.set(true);
    this.expenses.set([]);
    this.selectedMonth.set(month);

    this.expenseService.getExpenses(month).subscribe({
      next: (response) => {
        this.expenses.set(response.data.reverse());
        this.screenLoading.set(false);
      },
      error: (error) => {
        console.log(error);
        this.screenLoading.set(false);
      }
    });
  }

  canChangeMonth(direction: -1 | 1): boolean {
    const months = this.months().slice().sort();
    const currentIndex = months.indexOf(this.selectedMonth());

    const nextIndex = currentIndex + direction;

    return nextIndex >= 0 && nextIndex < months.length;
  }

  changeMonth(direction: -1 | 1) {
    const months = this.months().slice().sort();
    const currentIndex = months.indexOf(this.selectedMonth());

    const nextIndex = currentIndex + direction;

    if (nextIndex < 0 || nextIndex >= months.length) {
      return;
    }

    this.loadExpenses(months[nextIndex]);
  }

  createExpense() {
    this.buttonLoading.set(true);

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
          this.buttonLoading.set(false);
        },
        error: (error) => {
          console.log(error);
          this.buttonLoading.set(false);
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
          this.buttonLoading.set(false);
        },
        error: (error) => {
          console.log(error);
          this.buttonLoading.set(false);
        }
      });

    }
  }

  editExpense() {
    this.buttonLoading.set(true);
    
    const expense = this.selectedExpense();
    const operationType = this.operationType();
    
    if (!expense || !operationType || !this.expenseCategory) {
      return;
    }
    
    if (operationType === 'SINGLE') {
      this.expenseService.editExpense(expense.id, this.expenseName, this.expensePrice, this.expenseCategory, this.expenseDate).subscribe({
        next: () => {
          this.closeModal();
          this.loadAvailableMonths();
          this.buttonLoading.set(false);
        },
        error: (error) => {
          console.log(error);
          this.buttonLoading.set(false);
        }
      })
      
      return;
    }
    
    if (!expense.installmentGroupId) {
      return
    }
    
    this.expenseService.editInstallment(expense.installmentGroupId, this.expenseName, this.expenseInstallmentTotalPrice, this.expenseCategory, this.expenseDate, this.expenseInstallments).subscribe({
      next: () => {
        this.closeModal();
        this.loadAvailableMonths();
        this.buttonLoading.set(false);
      },
      error: (error) => {
        console.log(error);
        this.buttonLoading.set(false);
      }
    })
  }

  confirmDelete() {
    const expense = this.selectedExpense();
    const type = this.operationType();

    if (!expense || !type) {
      return;
    }

    if (type === 'SINGLE') {
      this.deleteExpense(expense.id, 'SINGLE');
    } else if (expense.installmentGroupId) {
      this.deleteExpense(expense.installmentGroupId, 'ALL_INSTALLMENTS');
    }
  }

  deleteExpense(id: string, operationType: 'SINGLE' | 'ALL_INSTALLMENTS') {
      this.buttonLoading.set(true);

    if (operationType === 'SINGLE') {
      this.expenseService.deleteExpense(id).subscribe({
        next: () => {
          this.closeModal();
          this.loadAvailableMonths();
          this.buttonLoading.set(false);
        },
        error: (error) => {
          console.log(error);
          this.buttonLoading.set(false);
        }
      })
    } else {
      this.expenseService.deleteInstallment(id).subscribe({
        next: () => {
          this.closeModal();
          this.loadAvailableMonths();
          this.buttonLoading.set(false);
        },
        error: (error) => {
          console.log(error);
          this.buttonLoading.set(false);
        }
      })
    }
  }
}
