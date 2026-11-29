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
  username = '';
  password = '';
  errorMessage = signal('');
  isLoading = signal(false);

  private handleError(error: any, fallback: string) {
    this.errorMessage.set(
      error.error?.message || fallback
    );
  }
  
  register() {
    this.isLoading.set(true);

    this.auth.register(this.name, this.username, this.password)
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
