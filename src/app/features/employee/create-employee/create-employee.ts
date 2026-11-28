import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../shared/services/auth.service';
import { Button } from '../../../shared/components/button/button';

@Component({
  selector: 'app-create-employee',
  standalone: true,
  imports: [FormsModule, Button],
  templateUrl: './create-employee.html',
})
export class CreateEmployee {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private successTimeout: ReturnType<typeof setTimeout> | null = null;

  employeeData = {
    name: '',
    email: '',
    phone: '',
    password: '',
  };

  confirmPassword = '';

  showPassword = signal<boolean>(false);
  showConfirmPassword = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  formatPhone(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 11);

    let formatted = digits;
    if (digits.length > 6) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    } else if (digits.length > 2) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    } else if (digits.length > 0) {
      formatted = `(${digits}`;
    }

    this.employeeData.phone = formatted;
    input.value = formatted;
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword.update((visible) => !visible);
  }

  dismissSuccessMessage(): void {
    if (this.successTimeout) {
      clearTimeout(this.successTimeout);
      this.successTimeout = null;
    }
    this.successMessage.set('');
  }

  private showSuccessFeedback(message: string): void {
    this.dismissSuccessMessage();
    this.successMessage.set(message);
    this.successTimeout = setTimeout(() => {
      this.successMessage.set('');
    }, 5000);
  }

  onCancel(): void {
    this.router.navigate(['/catalog']);
  }

  private resetForm(): void {
    this.employeeData = {
      name: '',
      email: '',
      phone: '',
      password: '',
    };
    this.confirmPassword = '';
    this.showPassword.set(false);
    this.showConfirmPassword.set(false);
  }

  createEmployee(): void {
    if (this.isLoading()) {
      return;
    }

    this.errorMessage.set('');
    this.dismissSuccessMessage();

    const name = this.employeeData.name.trim();
    const email = this.employeeData.email.trim();
    const phone = this.employeeData.phone.trim();
    const password = this.employeeData.password;

    if (!name || !email || !password || !this.confirmPassword) {
      this.errorMessage.set('Preencha todos os campos obrigatórios.');
      return;
    }

    if (password.length < 6) {
      this.errorMessage.set('A senha deve ter no mínimo 6 caracteres.');
      return;
    }

    if (password !== this.confirmPassword) {
      this.errorMessage.set('As senhas não coincidem.');
      return;
    }

    this.isLoading.set(true);

    this.authService
      .registerEmployee({
        name,
        email,
        phone: phone || undefined,
        password,
      })
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.resetForm();
          this.showSuccessFeedback(`Funcionário "${name}" cadastrado com sucesso!`);
        },
        error: (err) => {
          this.isLoading.set(false);
          if (err.status === 409) {
            this.errorMessage.set(
              err.error?.message || 'Já existe um usuário cadastrado com este e-mail.'
            );
          } else {
            this.errorMessage.set(
              err.error?.message || 'Não foi possível cadastrar o funcionário. Tente novamente.'
            );
          }
        },
      });
  }
}