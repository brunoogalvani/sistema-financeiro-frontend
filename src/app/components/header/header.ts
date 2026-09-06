import { Component, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {

  private router = inject(Router);

  pagina = ''

  constructor() {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {
        this.definirPagina();
      });

      this.definirPagina();
  }

  private definirPagina() {
    const url = this.router.url;

    if (url.includes('/dashboard')) {
      this.pagina = 'Dashboard';
    } else if (url.includes('/receitas')) {
      this.pagina = 'Receitas';
    } else if (url.includes('/despesas')) {
      this.pagina = 'Despesas';
    } else if (url.includes('/categorias')) {
      this.pagina = 'Categorias';
    }
  }
}
