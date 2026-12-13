import { Routes } from '@angular/router';
import { cartGuard } from './core/guards/cart.guard';
import { orderGuard } from './core/guards/order.guard';

const APP = 'Palco Aberto';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'eventos' },
  {
    path: 'eventos',
    title: `Eventos | ${APP}`,
    loadComponent: () => import('./features/catalog/catalog-page').then((m) => m.CatalogPage),
  },
  {
    path: 'eventos/:eventId',
    title: `Escolha seus assentos | ${APP}`,
    loadComponent: () =>
      import('./features/event-detail/event-detail-page').then((m) => m.EventDetailPage),
  },
  {
    path: 'carrinho',
    title: `Carrinho | ${APP}`,
    loadComponent: () => import('./features/cart/cart-page').then((m) => m.CartPage),
  },
  {
    path: 'checkout',
    title: `Pagamento | ${APP}`,
    canActivate: [cartGuard],
    loadComponent: () => import('./features/checkout/checkout-page').then((m) => m.CheckoutPage),
  },
  {
    path: 'meus-ingressos',
    title: `Meus ingressos | ${APP}`,
    loadComponent: () =>
      import('./features/my-tickets/my-tickets-page').then((m) => m.MyTicketsPage),
  },
  {
    path: 'meus-ingressos/:orderId',
    title: `Ingresso | ${APP}`,
    canActivate: [orderGuard],
    loadComponent: () => import('./features/order/order-page').then((m) => m.OrderPage),
  },
  {
    path: '**',
    title: `Página não encontrada | ${APP}`,
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
