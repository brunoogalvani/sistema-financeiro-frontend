import { Component } from '@angular/core';

@Component({
  selector: 'app-sidebar',
  imports: [],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {

  botao_selecionado = '';

  toggle_botao (botao: string) {
    this.botao_selecionado = this.botao_selecionado === botao ? '' : botao;
  }
  
}
