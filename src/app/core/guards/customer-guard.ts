import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from '../../shared/services/auth.service';
import { UserRole } from '../../shared/models/user-role';

export const customerGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const user = authService.currentUser();
  if (user) {
    return user.userRole === UserRole.CUSTOMER
      ? true
      : router.createUrlTree(['/catalog']);
  }

  return authService.fetchUser().pipe(
    map((loadedUser) => {
      if (!loadedUser) {
        return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
      }
      return loadedUser.userRole === UserRole.CUSTOMER
        ? true
        : router.createUrlTree(['/catalog']);
    }),
    catchError(() =>
      of(router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }))
    )
  );
};