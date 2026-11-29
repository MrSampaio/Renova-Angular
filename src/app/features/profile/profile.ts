import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../shared/services/auth.service';
import { UserRole } from '../../shared/models/user-role';
import { Button } from '../../shared/components/button/button';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, Button],
  templateUrl: './profile.html',
})
export class Profile {
  readonly authService = inject(AuthService);
  private successTimeout: ReturnType<typeof setTimeout> | null = null;
  private formHydrated = false;

  currentUser = this.authService.currentUser;

  profileData = {
    name: '',
    email: '',
    phone: '',
  };

  passwordData = {
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  };

  showCurrentPassword = signal<boolean>(false);
  showNewPassword = signal<boolean>(false);
  showConfirmPassword = signal<boolean>(false);

  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  userInitials = computed(() => {
    const name = this.currentUser()?.name?.trim() || '';
    if (!name) return 'U';
    const parts = name.split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  });

  roleLabel = computed(() => {
    const role = this.currentUser()?.userRole;
    return role === UserRole.EMPLOYEE ? 'Funcionário' : 'Cliente';
  });

  constructor() {
    effect(() => {
      const user = this.currentUser();
      if (user && !this.formHydrated) {
        this.syncFormWithUser();
        this.formHydrated = true;
      }
    });
  }

  private applyPhoneMask(value: string): string {
    const digits = value.replace(/\D/g, '').slice(0, 11);

    if (digits.length > 6) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
    }
    if (digits.length > 2) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }
    if (digits.length > 0) {
      return `(${digits}`;
    }
    return '';
  }

  syncFormWithUser(): void {
    const user = this.currentUser();
    if (!user) return;

    this.profileData = {
      name: user.name || '',
      email: user.email || '',
      phone: user.phone ? this.applyPhoneMask(user.phone) : '',
    };

    this.passwordData = {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    };

    this.showCurrentPassword.set(false);
    this.showNewPassword.set(false);
    this.showConfirmPassword.set(false);
    this.errorMessage.set('');
  }

  formatPhone(event: Event): void {
    const input = event.target as HTMLInputElement;
    const formatted = this.applyPhoneMask(input.value);

    this.profileData.phone = formatted;
    input.value = formatted;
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

  saveProfile(): void {
    if (this.isLoading()) {
      return;
    }

    this.errorMessage.set('');
    this.dismissSuccessMessage();

    const name = this.profileData.name.trim();
    const email = this.profileData.email.trim();
    const phone = this.profileData.phone.trim();
    const { currentPassword, newPassword, confirmNewPassword } = this.passwordData;

    if (!name || !email) {
      this.errorMessage.set('Nome completo e e-mail são obrigatórios.');
      return;
    }

    const wantsPasswordChange = Boolean(currentPassword || newPassword || confirmNewPassword);

    if (wantsPasswordChange) {
      if (!currentPassword) {
        this.errorMessage.set('Informe sua senha atual para alterar a senha.');
        return;
      }

      if (newPassword.length < 6) {
        this.errorMessage.set('A nova senha deve ter no mínimo 6 caracteres.');
        return;
      }

      if (newPassword !== confirmNewPassword) {
        this.errorMessage.set('A nova senha e a confirmação não coincidem.');
        return;
      }
    }

    this.isLoading.set(true);

    this.authService
      .updateProfile({
        name,
        email,
        phone: phone || undefined,
        currentPassword: wantsPasswordChange ? currentPassword : undefined,
        newPassword: wantsPasswordChange ? newPassword : undefined,
      })
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.syncFormWithUser();
          this.showSuccessFeedback('Suas informações foram atualizadas com sucesso!');
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(
            err.error?.message || 'Não foi possível salvar as alterações. Tente novamente.'
          );
        },
      });
  }
}