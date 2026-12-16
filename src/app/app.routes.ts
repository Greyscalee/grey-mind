import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'GreyMind',
    loadComponent: () =>
      import('./features/workspace/workspace-shell/workspace-shell').then((m) => m.Workspace),
  },
  { path: '**', redirectTo: '' },
];
