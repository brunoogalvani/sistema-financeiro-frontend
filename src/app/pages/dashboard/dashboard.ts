import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Router } from '@angular/router';

import { DespesasService, Expense } from '../../core/services/despesas.service';
import { ReceitasService, Income } from '../../core/services/receitas.service';
import { SharedMonthService } from '../../core/services/shared-month.service';
import { DecimalPipe } from '@angular/common';

interface CategorySummary {
  name: string;
  total: number;
  percentage: number;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {

  private despesasService = inject(DespesasService);
  private receitasService = inject(ReceitasService);
  private sharedMonthService = inject(SharedMonthService);

  private router = inject(Router);

  loading = signal(false);
  error = signal(false);

  months = signal<string[]>([]);
  selectedMonth = signal(this.getCurrentMonth());

  expenses = signal<Expense[]>([]);
  incomes = signal<Income[]>([]);

  private categoryColors = [
    '#6366f1',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#06b6d4',
    '#ec4899',
    '#64748b',
    '#84cc16',
    '#f97316',
  ];

  totalExpenses = computed(() =>
    this.expenses().reduce(
      (total, expense) => total + expense.price,
      0
    )
  );

  totalIncome = computed(() => {
    const month = this.selectedMonth();
    const [year, monthNumber] = month.split('-').map(Number);

    const startOfMonth = `${month}-01`;

    const lastDay = new Date(year, monthNumber, 0).getDate();

    const endOfMonth =
      `${month}-${String(lastDay).padStart(2, '0')}`;

    return this.incomes()
      .filter(income => {
        return (
          income.startDate <= endOfMonth &&
          (income.endDate === null || income.endDate >= startOfMonth)
        );
      })
      .reduce((total, income) => total + income.amount, 0);
  });

  balance = computed(() =>
    this.totalIncome() - this.totalExpenses()
  );

  expensesByCategory = computed<CategorySummary[]>(() => {
    const totals = new Map<string, number>();

    this.expenses().forEach(expense => {
      const category = expense.categoryName;

      totals.set(
        category,
        (totals.get(category) ?? 0) + expense.price
      );
    });

    const categories = Array.from(totals.entries())
      .map(([name, total]) => ({ name, total }))
      .sort((a, b) => b.total - a.total);

    const totalExpenses = this.totalExpenses();

    return categories.map((category, index) => ({
      ...category,
      percentage: totalExpenses > 0
        ? (category.total / totalExpenses) * 100
        : 0,
      color: this.categoryColors[index % this.categoryColors.length],
    }));
  });

  chartBackground = computed(() => {
    const categories = this.expensesByCategory();

    if (!categories.length) {
      return 'conic-gradient(#e5e7eb 0deg 360deg)';
    }

    let currentAngle = 0;

    const gradients = categories.map(category => {
      const start = currentAngle;
      currentAngle += category.percentage * 3.6;

      return `${category.color} ${start}deg ${currentAngle}deg`;
    });

    return `conic-gradient(${gradients.join(', ')})`;
  });

  recentExpenses = computed(() =>
    [...this.expenses()]
      .slice(0, 5)
  );

  ngOnInit(): void {
    this.loadAvailableMonths();
  }

  loadAvailableMonths(): void {
    this.despesasService.getAvailableMonths().subscribe({
      next: (response) => {
        const months = response.data.slice().sort();

        this.months.set(months);

        this.selectedMonth.set(this.getCurrentMonth());

        this.loadDashboard();
      },
      error: (error) => {
        console.error('Erro ao carregar meses disponíveis:', error);
        this.error.set(true);
      }
    });
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.error.set(false);

    const month = this.selectedMonth();

    forkJoin({
      expenses: this.despesasService.getExpenses(month),
      incomes: this.receitasService.getAllIncomes(),
    }).subscribe({
      next: (response) => {
          this.expenses.set(response.expenses.data.reverse());
          this.incomes.set(response.incomes.data);

          this.loading.set(false);
      },
      error: (error) => {
          console.error('Erro ao carregar dashboard:', error);

          this.error.set(true);
          this.loading.set(false);
      },
    });
  }

  canChangeMonth(direction: -1 | 1): boolean {
    const months = this.months().slice().sort();
    const currentMonth = this.selectedMonth();

    const availableMonths = [...new Set([
      ...months,
      this.getCurrentMonth()
    ])].sort();

    const currentIndex = availableMonths.indexOf(currentMonth);
    const nextIndex = currentIndex + direction;

    return nextIndex >= 0 && nextIndex < availableMonths.length;
  }

  changeMonth(direction: -1 | 1): void {
    const months = this.months().slice().sort();
    const availableMonths = [...new Set([
      ...months,
      this.getCurrentMonth()
    ])].sort();

    const currentIndex = availableMonths.indexOf(this.selectedMonth());
    const nextIndex = currentIndex + direction;

    if (nextIndex < 0 || nextIndex >= availableMonths.length) {
      return;
    }

    this.selectedMonth.set(availableMonths[nextIndex]);
    this.loadDashboard();
  }

  goToExpenses(): void {
    this.sharedMonthService.setMonth(this.selectedMonth());
    this.router.navigate(['/despesas']);
  }

  getMonthLabel(): string {
    const [year, month] = this.selectedMonth()
      .split('-')
      .map(Number);

    return new Date(year, month - 1, 1)
      .toLocaleDateString('pt-BR', {
        month: 'long',
        year: 'numeric',
      });
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  }

  formatDate(date: string): string {
    const [year, month, day] = date.split('-');

    return `${day}/${month}/${year}`;
  }

  private getCurrentMonth(): string {
    const now = new Date();

    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
}
