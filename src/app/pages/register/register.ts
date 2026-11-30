import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {

  private auth = inject(AuthService);
  private router = inject(Router);

  name = '';
  initialIncome: number | null = null;
  username = '';
  password = '';
  errorMessage = signal('');
  isLoading = signal(false);
  
  register() {
    if (this.initialIncome === null || this.initialIncome < 0) {
      this.errorMessage.set('Informe uma renda inicial válida.');
      return;
    }

    this.isLoading.set(true);

    this.auth.register(this.name, this.initialIncome, this.username, this.password)
      .pipe(
        switchMap(() => this.auth.login(this.username, this.password))
      )
      .subscribe({
        next: (response) => {
          localStorage.setItem('access_token', response.data.token);
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.errorMessage.set(
            error.error?.message || 'Erro ao realizar cadastro'
          );
          this.isLoading.set(false);
        }
      });
  }
}
