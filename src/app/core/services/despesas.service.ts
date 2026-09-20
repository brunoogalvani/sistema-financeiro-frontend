import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';

interface MonthListResponse {
  success: boolean;
  message: string;
  data: string[];
}

interface ExpenseListResponse {
  success: boolean;
  message: string;
  data: Expense[];
}

interface ExpenseResponse {
  success: boolean;
  message: string;
  data: Expense;
}

export interface Expense {
  id: string;
  name: string;
  price: number;
  categoryName: string;
  date: string;
  installmentGroupId: string | null;
  installmentNumber: number | null;
  totalInstallments: number | null;
  installmentTotalPrice: number | null;
}

interface InstallmentResponse {
  success: boolean;
  message: string;
  data: Installment[];
}

interface Installment {
  groupId: string;
  totalAmount: number;
  totalInstallments: number;
  installments: Expense[];
}

@Injectable({
  providedIn: 'root',
})
export class DespesasService {

  private http = inject(HttpClient);
  private apiUrl = `${enviroment.apiUrl}/expenses`;

  getAvailableMonths() {
    return this.http.get<MonthListResponse>(`${this.apiUrl}/months`);
  }

  //month = 2026-07
  getExpenses(month?: string) {
    if (month) {
      return this.http.get<ExpenseListResponse>(`${this.apiUrl}?month=${month}`);
    } else {
      return this.http.get<ExpenseListResponse>(this.apiUrl);
    }
  }

  createExpense(name: string, price: number, categoryId: string, date: string) {
    return this.http.post<ExpenseResponse>(this.apiUrl, { name, price, categoryId, date });
  }

  editExpense(expenseId: string, name: string, price: number, categoryId: string, date: string) {
    return this.http.patch<ExpenseResponse>(`${this.apiUrl}/${expenseId}`, { name, price, categoryId, date });
  }

  deleteExpense(expenseId: string) {
    return this.http.delete<ExpenseResponse>(`${this.apiUrl}/${expenseId}`);
  }

  createInstallment(name: string, totalPrice: number, categoryId: string, firstDate: string, installments: number) {
    return this.http.post<InstallmentResponse>(`${this.apiUrl}/installments`, { name, totalPrice, categoryId, firstDate, installments });
  }
  
  editInstallment(groupId: string, name: string, totalPrice: number, categoryId: string, firstDate: string, installments: number) {
    return this.http.patch<InstallmentResponse>(`${this.apiUrl}/installments/${groupId}`, { name, totalPrice, categoryId, firstDate, installments });
  }

  deleteInstallment(groupId: string) {
    return this.http.delete<InstallmentResponse>(`${this.apiUrl}/installments/${groupId}`);
  }
}
