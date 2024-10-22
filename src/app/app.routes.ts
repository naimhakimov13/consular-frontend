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
        path: 'application',
        loadComponent: () =>
          import(
            './pages/list-of-application/list-of-application.component'
          ).then((m) => m.ListOfApplicationComponent),
        canActivate: [authGuard],
      },
      {
        path: 'family-details',
        loadComponent: () =>
          import(
            './pages/family-details-form/family-details-form.component'
          ).then((m) => m.FamilyDetailsFormComponent),
      },
      {
        path: 'success-page',
        loadComponent: () =>
          import('./pages/success-page/success-page.component').then(
            (m) => m.SuccessPageComponent,
          ),
      },
      {
        path: 'family-details/:id',
        loadComponent: () =>
          import(
            './pages/family-details-form/family-details-form.component'
          ).then((m) => m.FamilyDetailsFormComponent),
      },
      {
        path: 'faq',
        loadComponent: () =>
          import('./pages/faq/faq.component').then((m) => m.FaqComponent),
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
