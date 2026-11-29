import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Categorias } from './pages/categorias/categorias';
import { Receitas } from './pages/receitas/receitas';
import { Despesas } from './pages/despesas/despesas';
import { authGuard } from '../auth.guard';
import { Login } from './pages/login/login';
import { AuthenticatedLayout } from './layouts/authenticated-layout/authenticated-layout';
import { Register } from './pages/register/register';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
    },
    {
        path: 'login',
        component: Login
    },
    {
        path: 'register',
        component: Register
    },
    {
        path: '',
        component: AuthenticatedLayout,
        canActivate: [authGuard],
        children: [
            {
                path: 'dashboard',
                component: Dashboard,
                data: { titulo: 'Dashboard' }
            },
            {
                path: 'categorias',
                component: Categorias,
                data: { titulo: 'Categorias' }
            },
            {
                path: 'receitas',
                component: Receitas,
                data: { titulo: 'Receitas' }
            },
            {
                path: 'despesas',
                component: Despesas,
                data: { titulo: 'Despesas' }
            }
        ]
    }
];
