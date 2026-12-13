import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CartStore } from '../services/cart.store';

/** Checkout só abre com assentos reservados e reserva ainda válida. */
export const cartGuard: CanActivateFn = () => {
  const cart = inject(CartStore);
  cart.tick();
  return cart.isActive() ? true : inject(Router).createUrlTree(['/carrinho']);
};
