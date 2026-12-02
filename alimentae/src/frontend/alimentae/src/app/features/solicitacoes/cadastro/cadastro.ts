import { Component, inject, signal, OnInit } from '@angular/core';

import { DoacaoService, DoacaoResponse } from '../../../services/doacao';

import { SolicitacaoService } from '../../../services/solicitacao';

@Component({
  imports: [],
  selector: 'app-cadastro',
  styleUrl: './cadastro.css',
  templateUrl: './cadastro.html',
})
export class Cadastro implements OnInit {

  private readonly doacaoService = inject(DoacaoService);

  private readonly solicitacaoService = inject(SolicitacaoService);

  protected readonly doacoes = signal<DoacaoResponse[]>([]);

  protected readonly carregando = signal(false);

  protected readonly enviando = signal(false);

  protected readonly mensagemErro = signal('');

  protected readonly mensagemSucesso = signal('');

  protected readonly doacaoSelecionadaId = signal<number | null>(null);

  protected readonly quantidadeSolicitada = signal<number | null>(null);

  ngOnInit(): void {
    this.carregarDoacoes();
  }

  protected carregarDoacoes(): void{

    this.carregando.set(true);
    this.mensagemErro.set('');

    this.doacaoService.listarDisponiveis().subscribe({

      next: (resposta) => {
        this.doacoes.set(resposta);
        this.carregando.set(false);
      },

      error: (erro) => {
        console.error('Erro ao carregar doações:', erro);

        this.mensagemErro.set('Não foi possível carregar as doações disponíveis.');

        this.carregando.set(false);
      }
    });
  }

  protected selecionarDoacao(event: Event): void{
    const valor = (event.target as HTMLSelectElement).value;

    this.doacaoSelecionadaId.set(valor ? Number(valor) : null);
  }

  protected alterarQuantidade(event: Event): void{
    const valor = (event.target as HTMLInputElement).value;

    this.quantidadeSolicitada.set(valor ? Number(valor) : null);
  }

  protected cadastrar(): void{

    if (this.enviando()){
      return;
    }

    this.mensagemErro.set('');
    this.mensagemSucesso.set('');

    const doacaoId = this.doacaoSelecionadaId();
    const quantidade = this.quantidadeSolicitada();

    if (doacaoId === null) {
      this.mensagemErro.set('Selecione uma doação.');
      return;
    }

    if (quantidade === null || quantidade <= 0 || !Number.isFinite(quantidade)) {
      this.mensagemErro.set('Informe uma quantidade válida.');
      return;
    }

    const doacao = this.doacoes().find(item => item.id === doacaoId);

    if (!doacao) {
      this.mensagemErro.set('Doação não encontrada.');
      return;
    }

    if (quantidade > doacao.quantidadeDisponivel) {
      this.mensagemErro.set('A quantidade solicitada é maior que a disponível.');
      return;
    }

    this.enviando.set(true);

    this.solicitacaoService.criar({
      doacaoId: doacaoId,
      quantidadeSolicitada: quantidade
    }).subscribe({

      next: () => {
        this.mensagemSucesso.set('Solicitação cadastrada com sucesso!');

        this.doacaoSelecionadaId.set(null);
        this.quantidadeSolicitada.set(null);

        this.enviando.set(false);
      },

      error: (erro) => {
        console.error('Erro ao cadastrar solicitação:', erro);

        this.mensagemErro.set('Não foi possível cadastrar a solicitação.');

        this.enviando.set(false);
      }
    });
  }
}
