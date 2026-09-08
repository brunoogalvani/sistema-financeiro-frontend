import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { enviroment } from '../../environments/environment'

interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
  }
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {

  private http = inject(HttpClient);
  private apiUrl = `${enviroment.apiUrl}/auth`;

  getUsername(): string | null {
    const token = localStorage.getItem('access_token');

    if (!token) {
      return null;
    }

    const payload = JSON.parse(atob(token.split('.')[1]));

    return payload.name;
  }

  login(username: string, password: string) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, {
      username,
      password
    });
  }
}
