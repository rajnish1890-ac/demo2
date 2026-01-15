import { Component, ChangeDetectorRef } from '@angular/core';
import { AuthService } from './../../app/services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login-page.html',
})
export class LoginPage {
  email = '';
  password = '';
  isSubmitting = false;
  serverErrors: Record<string, string> = {};
  showPassword = false;

  constructor(private readonly auth: AuthService, private readonly router: Router, private readonly toastr: ToastrService, private readonly cd: ChangeDetectorRef) {}

  validateEmail(): string | null {
    if (!this.email.trim()) {
      return 'Email is required';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      return 'Please enter a valid email address';
    }
    return null;
  }

  validatePassword(): string | null {
    if (!this.password) {
      return 'Password is required';
    }
    return null;
  }

  get generalError(): string | null {
    return this.serverErrors?.['general'] ?? null;
  }

  login(form: NgForm) {
    // Clear previous server errors
    this.serverErrors = {};

    // Mark all fields as touched
    Object.keys(form?.controls ?? {}).forEach(key => {
      if (form.controls?.[key]) {
        form.controls[key].markAsTouched();
      }
    });

    // Validate all fields
    const emailError = this.validateEmail();
    const passwordError = this.validatePassword();

    if (emailError || passwordError || form.invalid) {
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;

    this.auth.login({ email: this.email.trim(), password: this.password }).subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        this.toastr.success('Login successful', 'Success');
        this.auth.setUserName(res?.name ?? '');
        // Navigate to listing page - component will load products automatically
        this.router.navigate(['/listing']).catch(err => {
          console.error('Navigation error after login:', err);
          this.toastr.error('Navigation failed', 'Error');
        });
      },
      error: (err: any) => {
        // Ensure loading state reset first
        this.isSubmitting = false;
        this.serverErrors = {};

        // Network/CORS or server unreachable → ProgressEvent
        if (err?.error instanceof ProgressEvent) {
          this.serverErrors['general'] = 'Cannot reach server. Check if backend is running on http://localhost:5000.';
          this.toastr.error(this.serverErrors['general'], 'Error');
        } else if (Array.isArray(err?.error?.errors)) {
          // Handle validation errors from backend
          err.error.errors.forEach((error: any) => {
            this.serverErrors[error.field] = error.message;
          });
          this.toastr.error(err.error.errors[0]?.message ?? 'Validation error', 'Error');
        } else if (err?.error?.message) {
          this.serverErrors['general'] = err.error.message;
          this.toastr.error(this.serverErrors['general'], 'Error');
        } else if (typeof err?.error === 'string') {
          this.serverErrors['general'] = err.error;
          this.toastr.error(this.serverErrors['general'], 'Error');
        } else if (err?.message) {
          this.serverErrors['general'] = err.message;
          this.toastr.error(this.serverErrors['general'], 'Error');
        } else {
          this.serverErrors['general'] = 'Something went wrong. Please try again.';
          this.toastr.error(this.serverErrors['general'], 'Error');
        }

        // Force change detection in case this callback ran outside Angular zone
        this.cd.detectChanges();
      },
    });
  }
}
