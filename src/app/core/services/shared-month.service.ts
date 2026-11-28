import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class SharedMonthService {

  private month = signal<string | null>(null);

  selectedMonth = this.month.asReadonly();

  setMonth(month: string): void {
    this.month.set(month);
  }

  clearMonth(): void {
    this.month.set(null);
  }
}