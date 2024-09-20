import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/main/main.component').then((m) => m.MainComponent),
  },
  {
    path: 'family-details',
    loadComponent: () =>
      import('./pages/family-details-form/family-details-form.component').then(
        (m) => m.FamilyDetailsFormComponent,
      ),
  },
];
