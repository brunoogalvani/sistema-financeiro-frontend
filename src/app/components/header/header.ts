import { Component, inject } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {

  private router = inject(Router);
  private route = inject(ActivatedRoute);

  pagina = ''

  constructor() {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        let route = this.route;

        while (route.firstChild) {
          route = route.firstChild;
        }

        route.data.subscribe(data => {
          this.pagina = data['titulo'];
        })
      });
  }
}
