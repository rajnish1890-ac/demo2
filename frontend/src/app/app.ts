import { Component, effect, signal } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  isAuthenticated = false;
  sidebarOpen = signal(true);

  constructor(public auth: AuthService) {
    // Check auth state on init
    this.checkAuthState();
    
    // React to auth state changes to update navbar
    effect(() => {
      this.isAuthenticated = this.auth.isAuthenticated();
      // Open sidebar on login (desktop only)
      if (this.isAuthenticated) {
        if (globalThis.window.innerWidth >= 768) {
          this.sidebarOpen.set(true);
        }
      } else {
        // Close sidebar on logout
        this.sidebarOpen.set(false);
      }
    });

    // Handle window resize for responsive behavior
    if (globalThis.window !== undefined) {
      globalThis.window.addEventListener('resize', () => {
        if (globalThis.window.innerWidth < 768) {
          this.sidebarOpen.set(false);
        }
      });
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen.set(!this.sidebarOpen());
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  handleKeyDown(event: KeyboardEvent): void {
    // Handle keyboard events for accessibility
    switch (event.key) {
      case 'Escape':
        if (this.sidebarOpen()) {
          this.closeSidebar();
          event.preventDefault();
        }
        break;
      case 'Alt':
      case 'Control':
        // Allow Alt/Control combinations
        break;
      default:
        // Handle other keys as needed
        break;
    }
  }

  handleKeyPress(event: KeyboardEvent): void {
    // Handle key press events for accessibility
    // Currently not performing specific actions, but available for future use
  }

  handleKeyUp(event: KeyboardEvent): void {
    // Handle key up events for accessibility
    // Currently not performing specific actions, but available for future use
  }

  private checkAuthState(): void {
    // Check if already authenticated
    if (this.auth.isAuthenticated()) {
      this.isAuthenticated = true;
      return;
    }

    // Check with backend on app init
    this.auth.checkAuth().subscribe({
      next: () => {
        this.isAuthenticated = true;
      },
      error: () => {
        this.isAuthenticated = false;
      }
    });
  }
}
