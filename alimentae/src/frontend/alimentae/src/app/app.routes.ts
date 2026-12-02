import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';
import { Cadastro } from './features/auth/cadastro/cadastro';
import { Perfil } from './features/perfil/perfil';
import { Empresas } from './features/empresas/empresas';
import { Ongs } from './features/ongs/ongs';
import { Lista } from './features/solicitacoes/lista/lista';
import { Cadastro as CadastroSolicitacao } from './features/solicitacoes/cadastro/cadastro';
import { Detalhes } from './features/solicitacoes/detalhes/detalhes';

import { authGuard } from './core/auth/auth.guard';
import { empresaGuard } from './core/auth/empresa.guard';
import { ongGuard } from './core/auth/ong.guard';
import { Doacoes } from './features/doacoes/doacoes';
import { doacaoGuard } from './core/auth/doacao.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'perfil',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: Login,
    title: 'Login | Alimentaê',
  },
  {
    path: 'cadastro',
    component: Cadastro,
    title: 'Cadastro | Alimentaê',
  },
  {
    path: 'perfil',
    component: Perfil,
    canActivate: [authGuard],
    title: 'Meu perfil | Alimentaê',
  },
  {
    path: 'empresas',
    component: Empresas,
    canActivate: [authGuard, empresaGuard],
    title: 'Minha empresa | Alimentaê',
  },
  {
    path: 'ongs',
    component: Ongs,
    canActivate: [authGuard, ongGuard],
    title: 'Minha ONG | Alimentaê',
  },
  {
    path: 'solicitacoes/cadastro',
    component: CadastroSolicitacao,
    canActivate: [authGuard, ongGuard],
    title: 'Nova solicitação | Alimentaê',
  },
  {
    path: 'solicitacoes/:id',
    component: Detalhes,
    canActivate: [authGuard],
    title: 'Detalhes da solicitação | Alimentaê',
  },
  {
    path: 'solicitacoes',
    component: Lista,
    canActivate: [authGuard],
    pathMatch: 'full',
    title: 'Solicitações | Alimentaê',
  },
  {
    path: 'doacoes',
    component: Doacoes,
    canActivate: [authGuard, doacaoGuard],
    title: 'Doacao | Alimentaê',
  },
  {
    path: '**',
    redirectTo: 'perfil',
  },
];
