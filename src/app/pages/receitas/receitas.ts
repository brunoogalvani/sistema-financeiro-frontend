import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { FormsModule } from '@angular/forms';
import { ReceitasService } from '../../core/services/receitas.service';
import { Modal } from '../../components/modal/modal';

registerLocaleData(localePt, 'pt-BR');

@Component({
  selector: 'app-receitas',
  imports: [FormsModule, Modal, CurrencyPipe, DatePipe],
  templateUrl: './receitas.html',
  styleUrl: './receitas.css',
})
export class Receitas implements OnInit {

  private receitasService = inject(ReceitasService);
  
  today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  receitas = signal<any[]>([]);
  screenLoading = signal(true);
  buttonLoading = signal(false);

  modalOpen = signal<'CREATE' | 'EDIT' | 'DELETE' | null>(null);

  editandoId = signal<string | null>(null);
  receitaSelecionada = signal<string | null>(null);

  valor = signal<number | null>(null);
  dataInicio = signal('');
  dataFim = signal<string | null>(null);

  totalReceitasAtivas = computed(() =>
    this.receitas()
      .filter(receita => receita.endDate === null || receita.endDate >= this.today)
      .reduce((total, receita) => total + receita.amount, 0)
  );

  quantidadeReceitasAtivas = computed(() =>
    this.receitas().filter(receita => receita.endDate === null || receita.endDate >= this.today).length
  );

  ngOnInit(): void {
    this.carregarReceitas();
  }

  carregarReceitas(): void {
    this.screenLoading.set(true);

    this.receitasService.getAllIncomes().subscribe({
      next: (response) => {
        this.receitas.set(response.data);
        this.screenLoading.set(false);
      },
      error: (error) => {
        console.error('Erro ao carregar receitas:', error);
        this.screenLoading.set(false);
      }
    });
  }

  abrirFormulario(): void {
    this.limparFormulario();
    this.modalOpen.set('CREATE');
  }

  editarReceita(receita: any): void {
    this.editandoId.set(receita.id);
    this.valor.set(receita.amount);
    this.dataInicio.set(receita.startDate);
    this.dataFim.set(receita.endDate);

    this.modalOpen.set('EDIT');
  }

  salvarReceita(): void {
    this.buttonLoading.set(true);

    const valor = this.valor();
    const dataInicio = this.dataInicio();

    if (!this.isIncomeValid()) {
      this.buttonLoading.set(false);
      return;
    }

    const id = this.editandoId();

    if (id) {
      this.receitasService.editIncome(id, {
        amount: valor!,
        startDate: dataInicio,
        endDate: this.dataFim()
      }).subscribe({
        next: () => {
          this.carregarReceitas();
          this.closeModal();
          this.buttonLoading.set(false);
        },
        error: (error) => {
          console.error('Erro ao editar receita:', error)
          this.buttonLoading.set(false);
        }
      });

    } else {
      this.receitasService.createIncome(valor!, dataInicio).subscribe({
        next: () => {
          this.carregarReceitas();
          this.closeModal();
          this.buttonLoading.set(false);
        },
        error: (error) => {
          console.error('Erro ao cadastrar receita:', error)
          this.buttonLoading.set(false);
        }
      });
    }
  }

  excluirReceita(receita: any): void {
    this.receitaSelecionada.set(receita.id);
    this.modalOpen.set('DELETE');
  }

  confirmDelete(): void {
    this.buttonLoading.set(true);

    const id = this.receitaSelecionada();

    if (!id) {
      return;
    }

    this.receitasService.deleteIncome(id).subscribe({
      next: () => {
        this.carregarReceitas();
        this.closeModal();
        this.buttonLoading.set(false);
      },
      error: (error) => {
        console.error('Erro ao excluir receita:', error)
        this.buttonLoading.set(false);
      }
    });
  }

  isIncomeValid(): boolean {
    const valor = this.valor();
    const dataInicio = this.dataInicio();
    const dataFim = this.dataFim();

    if (!valor || valor <= 0 || !dataInicio) {
      return false;
    }

    if (this.modalOpen() === 'EDIT' && dataFim && dataInicio > dataFim) {
      return false;
    }

    return true;
  }

  closeModal(): void {
    this.modalOpen.set(null);
    this.receitaSelecionada.set(null);
    this.limparFormulario();
  }

  private limparFormulario(): void {
    this.editandoId.set(null);
    this.valor.set(null);
    this.dataInicio.set('');
    this.dataFim.set(null);
  }
}
