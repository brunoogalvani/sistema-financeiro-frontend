import { Component, signal } from '@angular/core';
import { SidebarButton } from '../sidebar-button/sidebar-button';

@Component({
  selector: 'app-sidebar',
  imports: [SidebarButton],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar {
  menuAberto = signal(false);

  botoes = [
    {
      nome: 'Dashboard',
      icone: 'bi-house-door',
      rota: '/dashboard'
    },
    {
      nome: 'Categorias',
      icone: 'bi-tag',
      rota: '/categorias'
    },
    {
      nome: 'Receitas',
      icone: 'bi-arrow-up-circle',
      rota: '/receitas'
    },
    {
      nome: 'Despesas',
      icone: 'bi-arrow-down-circle',
      rota: '/despesas'
    }
  ];
}
