import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard/dashboard';
import { Categorias } from './pages/categorias/categorias';
import { Receitas } from './pages/receitas/receitas';
import { Despesas } from './pages/despesas/despesas';

export const routes: Routes = [
    {
        path: 'dashboard',
        component: Dashboard
    },
    {
        path: 'categorias',
        component: Categorias
    },
    {
        path: 'receitas',
        component: Receitas
    },
    {
        path: 'despesas',
        component: Despesas
    },
];
