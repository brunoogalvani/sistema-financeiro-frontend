import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Categorias } from './pages/categorias/categorias';
import { Receitas } from './pages/receitas/receitas';
import { Despesas } from './pages/despesas/despesas';

export const routes: Routes = [
    {
        path: 'dashboard',
        component: Dashboard,
        data: { titulo: 'Dashboard'}
    },
    {
        path: 'categorias',
        component: Categorias,
        data: { titulo: 'Categorias'}
    },
    {
        path: 'receitas',
        component: Receitas,
        data: { titulo: 'Receitas'}
    },
    {
        path: 'despesas',
        component: Despesas,
        data: { titulo: 'Despesas'}
    },
];
