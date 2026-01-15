import { Component } from '@angular/core';
import { AuthService } from './../../app/services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-signup-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './signup-page.html',
})
export class SignupPage {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  isSubmitting = false;
  serverErrors: Record<string, string> = {};
  showPassword = false;
  showConfirmPassword = false;

  constructor(private readonly auth: AuthService, private readonly router: Router) {}

  validateName(): string | null {
    if (!this.name?.trim()) {
      return 'Name is required';
    }
    if (this.name?.trim().length < 3) {
      return 'Name must be at least 3 characters';
    }
    return null;
  }

  validateEmail(): string | null {
    if (!this.email?.trim()) {
      return 'Email is required';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email?.trim() || '')) {
      return 'Please enter a valid email address';
    }
    return null;
  }

  validatePassword(): string | null {
    if (!this.password) {
      return 'Password is required';
    }
    if (this.password.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    // Must have at least one uppercase or lowercase letter
    if (!/[a-zA-Z]/.test(this.password)) {
      return 'Password must contain at least 1 letter';
    }
    // Must have at least one number
    if (!/\d/.test(this.password)) {
      return 'Password must contain at least 1 number';
    }
    // Must have at least one special character
    if (!/[!@#$%on^&*()_+=[{};'":|,.<>?-]/.test(this.password)) {
      return 'Password must contain at least 1 special character (!@#$%^&*...)';
    }
    return null;
  }

  validateConfirmPassword(): string | null {
    if (!this.confirmPassword) {
      return 'Please confirm your password';
    }
    if (this.password !== this.confirmPassword) {
      return 'Passwords do not match';
    }
    return null;
  }

  // Returns true when the two password fields do not match
  get passwordsMismatch(): boolean {
    // consider mismatch when either field has a value and they differ
    return (this.password !== this.confirmPassword);
  }

  get generalError(): string | null {
    return this.serverErrors['general'] || null;
  }

  signup(form: NgForm) {
    // Clear previous server errors
    this.serverErrors = {};

    // Mark all fields as touched
    if (form.controls) {
      Object.keys(form.controls).forEach(key => {
        form.controls[key]?.markAsTouched();
      });
    }

    // Validate all fields
    const nameError = this.validateName();
    const emailError = this.validateEmail();
    const passwordError = this.validatePassword();
    const confirmPasswordError = this.validateConfirmPassword();

    if (nameError || emailError || passwordError || confirmPasswordError || form.invalid) {
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    this.isSubmitting = true;

    this.auth.signup({ 
      name: this.name?.trim(), 
      email: this.email?.trim(), 
      password: this.password 
    }).subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        // Redirect to login on successful signup
        this.router.navigate(['/login']).catch(err => {
          console.error('Navigation error after signup:', err);
        });
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.serverErrors = {};

        if (err?.error instanceof ProgressEvent) {
          this.serverErrors['general'] = 'Cannot reach server. Check if backend is running on http://localhost:5000.';
        } else if (Array.isArray(err?.error?.errors)) {
          // Handle validation errors from backend
          err.error.errors.forEach((error: any) => {
            this.serverErrors[error.field] = error?.message;
          });
        } else if (err?.error?.message) {
          this.serverErrors['general'] = err.error.message;
        } else if (typeof err?.error === 'string') {
          this.serverErrors['general'] = err.error;
        } else if (err?.message) {
          this.serverErrors['general'] = err.message;
        } else {
          this.serverErrors['general'] = 'Something went wrong. Please try again.';
        }
      },
    });
  }
}