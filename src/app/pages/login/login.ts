import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  private auth = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';
  errorMessage = signal('');
  isLoading = signal(false);

  login() {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.auth.login(this.username, this.password).subscribe({
      next: (response) => {

        localStorage.setItem('access_token', response.data.token);
        this.router.navigate(['/dashboard']);

      },
      error: (error) => {

        this.errorMessage.set(
          error.error?.message || 'Erro ao realizar login'
        );

        this.isLoading.set(false);
      }
    });
  }

}
