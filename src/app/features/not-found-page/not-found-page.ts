import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { APP_ROUTES } from '../../core/app-routes.constants';
import { SharedModule } from '../../shared/shared.module';

@Component({
  selector: 'app-not-found-page',
  imports: [SharedModule, MatCardModule, RouterLink],
  templateUrl: './not-found-page.html',
  styleUrl: './not-found-page.scss',
})
export class NotFoundPage {
  private readonly router = inject(Router);

  readonly appRoutes = APP_ROUTES;

  goToDashboard(): void {
    void this.router.navigate(['/']);
  }
}
