import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { OrdersStore } from '../services/orders.store';

/** Página do ingresso só abre para pedidos existentes neste navegador. */
export const orderGuard: CanActivateFn = (route) => {
  const exists = inject(OrdersStore).byId(route.paramMap.get('orderId'));
  return exists ? true : inject(Router).createUrlTree(['/meus-ingressos']);
};
