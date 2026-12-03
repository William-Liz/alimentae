import { Component, inject, signal, OnInit, computed } from '@angular/core';

import { SolicitacaoService, SolicitacaoResponse } from '../../../services/solicitacao';

import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  imports: [DatePipe, DecimalPipe, RouterLink],
  selector: 'app-lista',
  styleUrl: './lista.css',
  templateUrl: './lista.html',
})
export class Lista implements OnInit {

  private readonly solicitacaoService = inject(SolicitacaoService);

  protected readonly solicitacoes = signal<SolicitacaoResponse[]>([]);

  protected readonly carregando = signal(false);

  protected readonly mensagemErro = signal('');

  protected readonly totalSolicitacoes = computed(
    () => this.solicitacoes().length
  );

  protected readonly totalPendentes = computed(
    () => this.solicitacoes().filter(
      solicitacao => solicitacao.status === 'PENDENTE'
    ).length
  );

  protected readonly totalAprovadas = computed(
    () => this.solicitacoes().filter(
      solicitacao => solicitacao.status === 'APROVADA'
    ).length
  );

  protected readonly totalConcluidas = computed(
    () => this.solicitacoes().filter(
      solicitacao => solicitacao.status === 'CONCLUIDA'
    ).length
  );

  ngOnInit(): void {
    this.carregarSolicitacoes();
  }

  protected carregarSolicitacoes(): void{
    this.carregando.set(true);
    this.mensagemErro.set('');

    this.solicitacaoService.listar().subscribe({

      next: (resposta) => {
        this.solicitacoes.set(resposta);
        this.carregando.set(false);
      },

      error: (erro) => {
        console.error('Erro ao carregar solicitações: ', erro);

        this.mensagemErro.set('Não foi possível carregar as solicitações.');

        this.carregando.set(false);
      }
    });
  }

  protected rotuloStatus(status: string): string {

    const rotulos: Record<string, string> = {
      PENDENTE: 'Pendente',
      APROVADA: 'Aprovada',
      RECUSADA: 'Recusada',
      CANCELADA: 'Cancelada',
      CONCLUIDA: 'Concluída',
    };

    return rotulos[status] ?? status;
  }

  protected classeStatus(status: string): string {
    return `status-badge status-${status.toLowerCase()}`;
  }
}
