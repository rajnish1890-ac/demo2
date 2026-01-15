import { Component, effect } from '@angular/core';
import { AuthService } from './../../app/services/auth.service';

import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-welcome-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl:'./welcome-page.html'
})
export class WelcomePage {
  name = '';

  constructor(private readonly auth: AuthService) {
    effect(() => (this.name = this.auth.userName()));
  }
   logout() {
    this.auth.logout(); // Calls the service method
  }
  
}
