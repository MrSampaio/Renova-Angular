import { Component } from '@angular/core';
import { Button } from '../../shared/components/button/button';
import { Router } from '@angular/router';

@Component({
  imports: [
    Button
  ],
  selector: 'app-landing-page-footer',
  styleUrl: './landing-page-footer.css',
  templateUrl: './landing-page-footer.html',
})
export class LandingPageFooter {
  constructor(private router: Router){}
    navigateToLogin() {
      this.router.navigate(['/login']);
    }
}
