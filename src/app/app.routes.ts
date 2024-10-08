import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/main/main.component').then((m) => m.MainComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'family-details',
        loadComponent: () =>
          import(
            './pages/family-details-form/family-details-form.component'
          ).then((m) => m.FamilyDetailsFormComponent),
      },
      {
        path: 'family-details/:id',
        loadComponent: () =>
          import(
            './pages/family-details-form/family-details-form.component'
          ).then((m) => m.FamilyDetailsFormComponent),
      },
      {
        path: 'list-of-application',
        loadComponent: () =>
          import(
            './pages/list-of-application/list-of-application.component'
          ).then((m) => m.ListOfApplicationComponent),
        canActivate: [authGuard],
        canActivateChild: [authGuard],
      },
      {
        path: 'fag',
        loadComponent: () =>
          import('./pages/fag/fag.component').then((m) => m.FagComponent),
      },
      {
        path: 'contact',
        loadComponent: () =>
          import('./pages/contact/contact.component').then(
            (m) => m.ContactComponent,
          ),
      },
    ],
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '**',
    redirectTo: '',
    pathMatch: 'full',
  },
];
