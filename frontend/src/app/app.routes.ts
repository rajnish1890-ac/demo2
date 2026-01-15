import { Routes } from '@angular/router';
import { LoginPage } from '../components/login-page/login-page';
import { SignupPage } from '../components/signup-page/signup-page';
import { ListingPage } from '../components/listing-page/listing-page';
import { WelcomePage } from '../components/welcome-page/welcome-page';
import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginPage, canActivate: [guestGuard] },
  { path: 'signup', component: SignupPage, canActivate: [guestGuard] },
  { path: 'listing', component: ListingPage, canActivate: [authGuard] },
  { path: 'welcome', component: WelcomePage, canActivate: [authGuard] },
];
