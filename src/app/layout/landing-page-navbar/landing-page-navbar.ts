import { Component } from '@angular/core';
import { Button } from '../../shared/components/button/button';
import { Router } from '@angular/router';

@Component({
  imports: [Button],
  selector: 'app-landing-page-navbar',
  styleUrl: './landing-page-navbar.css',
  templateUrl: './landing-page-navbar.html',
})
export class LandingPageNavbar {
  constructor(private router: Router){}
    navigateToLogin() {
      this.router.navigate(['/login']);
    }
}
