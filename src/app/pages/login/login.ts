import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  private auth = inject(AuthService);
  private router = inject(Router);

  username = '';
  password = '';
  errorMessage = signal('');

  login() {
    
    this.auth.login(this.username, this.password).subscribe({
      next: (response) => {
        
        localStorage.setItem('access_token', response.data.token);
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {

        this.errorMessage.set(
          error.error.message || 'Erro ao realizar login'
        );
      }
    })
  }

}
