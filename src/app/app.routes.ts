import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'GreyMind',
    loadComponent: () => import('./welcome').then((m) => m.Welcome),
  },
  { path: '**', redirectTo: '' },
];
