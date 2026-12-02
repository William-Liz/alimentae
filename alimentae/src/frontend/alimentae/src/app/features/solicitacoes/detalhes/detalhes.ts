import { Component, inject, signal, OnInit } from '@angular/core';

import { ActivatedRoute } from '@angular/router';

import { DatePipe, DecimalPipe } from '@angular/common';

import { SolicitacaoService, SolicitacaoResponse } from '../../../services/solicitacao';

import { DoacaoService, DoacaoResponse } from '../../../services/doacao';

import { AuthService } from '../../../core/auth/auth.service';

@Component({
  imports: [DatePipe, DecimalPipe],
  selector: 'app-detalhes',
  styleUrl: './detalhes.css',
  templateUrl: './detalhes.html',
})
export class Detalhes implements OnInit {

  private readonly route = inject(ActivatedRoute);

  private readonly solicitacaoService = inject(SolicitacaoService);

  private readonly doacaoService = inject(DoacaoService);

  private readonly authService = inject(AuthService);

  protected readonly solicitacao = signal<SolicitacaoResponse | null>(null);

  protected readonly doacao = signal<DoacaoResponse | null>(null);

  protected readonly carregando = signal(false);

  protected readonly mensagemErro = signal('');

  protected readonly tipoUsuario = this.authService.tipoUsuario;

  protected readonly mensagemSucesso = signal('');

  protected readonly enviando = signal(false);

  protected readonly erroCarregamento = signal('');

  ngOnInit(): void {
    this.carregarDetalhes();
  }

  protected carregarDetalhes(): void {

    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.erroCarregamento.set('ID da solicitação inválido.');
      return;
    }

    this.carregando.set(true);
    this.erroCarregamento.set('');

    this.solicitacaoService.buscarPorId(id).subscribe({

      next: (resposta) => {
        this.solicitacao.set(resposta);

        this.carregarDoacao(resposta.doacaoId);
      },

      error: (erro) => {
        console.error('Erro ao buscar solicitação:', erro);

        this.erroCarregamento.set('Não foi possível carregar a solicitação.');

        this.carregando.set(false);
      }
    });
  }

  protected carregarDoacao(doacaoId: number): void {

    this.doacaoService.buscarPorId(doacaoId).subscribe({

      next: (resposta) => {
        this.doacao.set(resposta);
        this.carregando.set(false);
      },

      error: (erro) => {
        console.error('Erro ao buscar doação:', erro);

        this.erroCarregamento.set(
          'Não foi possível carregar os dados da doação.'
        );

        this.carregando.set(false);
      }
    });
  }

  protected aprovar(): void {
    this.atualizarStatus('aprovar');
  }

  protected recusar(): void {
    this.atualizarStatus('recusar');
  }

  protected cancelar(): void {
    this.atualizarStatus('cancelar');
  }

  protected concluir(): void {
    this.atualizarStatus('concluir');
  }

  private atualizarStatus(
    acao: 'aprovar' | 'recusar' | 'cancelar' | 'concluir'
  ): void {
    const id = this.solicitacao()?.id;

    if (!id || this.enviando()){
      return;
    }

    this.enviando.set(true);
    this.mensagemErro.set('');
    this.mensagemSucesso.set('');

    this.solicitacaoService[acao](id).subscribe({
      next: (resposta) => {
        this.solicitacao.set(resposta);
        this.mensagemSucesso.set('Solicitação atualizada com sucesso.');
        this.enviando.set(false);
      },
      error: (erro) => {
        console.error('Erro ao atualizar solicitação:', erro);
        this.mensagemErro.set('Não foi possível atualizar a solicitação.');
        this.enviando.set(false);
      }
    });
  }
}
