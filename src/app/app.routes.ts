import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home';
import { NotFoundComponent } from './features/not-found/not-found';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  // The same page without any contact details, to link from Upwork (see SiteMode).
  {
    path: 'portfolio',
    component: HomeComponent,
    title: 'Fasica Zewdie | Senior Flutter & .NET Engineer',
  },
  // Private area: loaded on demand, never prerendered, never indexed.
  {
    path: 'admin',
    title: 'Admin | Fasica Zewdie',
    loadComponent: () => import('./features/admin/admin').then((m) => m.AdminComponent),
  },
  {
    path: 'access/:token',
    title: 'Private documents | Fasica Zewdie',
    loadComponent: () => import('./features/access/access').then((m) => m.AccessComponent),
  },
  { path: '**', component: NotFoundComponent, title: 'Page not found | Fasica Zewdie' },
];
