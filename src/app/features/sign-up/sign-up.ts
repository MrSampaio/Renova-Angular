import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { signUpRequest } from '../../shared/models/sign-up-request';
import { UserRole } from '../../shared/models/user-role';
import { Button } from '../../shared/components/button/button';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  standalone: true,
  imports: [Button, FormsModule, CommonModule, RouterLink],
  selector: 'app-sign-up',
  styleUrl: './sign-up.css',
  templateUrl: './sign-up.html',
})
export class SignUp {
  errorMessage = signal('');
  isLoading = signal(false);
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  constructor(private authService: AuthService, private router: Router) {}

  registerData: signUpRequest = {
    name: '',
    email: '',
    password: '',
    phone: '',
    role: UserRole.CUSTOMER,
  };

  confirmPassword: string = '';

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.update((visible) => !visible);
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }

  signUp(): void {
    if (this.registerData.password !== this.confirmPassword) {
      this.errorMessage.set('As senhas não coincidem. Verifique e tente novamente.');
      return;
    }

    if (!this.registerData.name || !this.registerData.email) {
      this.errorMessage.set('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.authService.register(this.registerData).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/catalog']);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set('Erro ao realizar o cadastro. Verifique os dados e tente novamente.');
        console.error(error);
      },
    });
  }
}