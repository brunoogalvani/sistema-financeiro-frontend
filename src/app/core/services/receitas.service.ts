import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../environments/environment';

interface IncomeResponse {
  success: boolean;
  message: string;
  data: Income;
}


interface IncomeListResponse {
  success: boolean;
  message: string;
  data: Income[];
}

export interface Income {
  id: string;
  amount: number;
  startDate: string;
  endDate: string | null;
}

interface EditIncomeData {
  amount?: number;
  startDate?: string;
  endDate?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class ReceitasService {

  private http = inject(HttpClient);
  private apiUrl = `${enviroment.apiUrl}/incomes`;

  getCurrentIncomes() {
    return this.http.get<IncomeListResponse>(`${this.apiUrl}/current`);
  }

  getAllIncomes() {
    return this.http.get<IncomeListResponse>(this.apiUrl);
  }

  createIncome(amount: number, startDate: string) {
    return this.http.post<IncomeResponse>(this.apiUrl, { amount, startDate });
  }

  editIncome(incomeId: string, data: EditIncomeData) {
    return this.http.patch<IncomeResponse>(`${this.apiUrl}/${incomeId}`, data);
  }

  deleteIncome(incomeId: string) {
    return this.http.delete<IncomeResponse>(`${this.apiUrl}/${incomeId}`);
  }
}
