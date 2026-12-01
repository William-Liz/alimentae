import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { DoacaoRequest, DoacaoResponse, DoacaoService } from '../../services/doacao';
import { AuthService } from '../../services/auth';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Header } from '../../components/header/header';
import { Footer } from '../../components/footer/footer';

type FiltroDoacao = 'todas' | 'disponiveis' | 'empresa';

type EstadoDoacao = 'carregando' | 'cadastra' | 'visualizacao' | 'edicao' | 'erro';

@Component({
  imports: [Header, ReactiveFormsModule, Footer],
  selector: 'app-doacoes',
  styleUrl: './doacoes.css',
  templateUrl: './doacoes.html',
})
export class Doacoes {
  private readonly formBuilder = inject(FormBuilder);
  private readonly doacaoService = inject(DoacaoService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  @Input() empresaId?: number;

  protected readonly doacoes = signal<DoacaoResponse[]>([]);
  protected readonly doacao = signal<DoacaoResponse | null>(null);
  protected readonly filtroAtual = signal<FiltroDoacao>('todas');
  protected readonly estado = signal<EstadoDoacao>('carregando');

  protected readonly carregando = signal(false);
  protected readonly mensagemErro = signal('');
  protected readonly mensagemSucesso = signal('');

  protected readonly formulario = this.formBuilder.nonNullable.group({
    nomeAlimento: ['', [Validators.required, Validators.maxLength(150)]],

    descricao: ['', [Validators.required, Validators.maxLength(255)]],

    quantidade: [1, [Validators.required, Validators.min(0.01)]],

    quantidadeDisponivel: [1, [Validators.required, Validators.min(0.01)]],

    unidadeMedida: ['', [Validators.required, Validators.maxLength(30)]],

    validade: ['', [Validators.required]],

    empresaId: [0, [Validators.required, Validators.min(1)]],
  });

  ngOnInit(): void {
    if (this.empresaId) {
      this.formulario.patchValue({ empresaId: this.empresaId });
      this.carregarPorEmpresa(this.empresaId);
      return;
    }

    this.carregarTodas();
  }

  protected carregarTodas(): void {
    this.filtroAtual.set('todas');
    this.executarListagem(() => this.doacaoService.listar());
  }

  protected carregarDisponiveis(): void {
    this.filtroAtual.set('disponiveis');
    this.executarListagem(() => this.doacaoService.listarDisponiveis());
  }

  protected carregarPorEmpresa(empresaId: number): void {
    if (!empresaId) {
      return;
    }

    this.filtroAtual.set('empresa');
    this.executarListagem(() => this.doacaoService.listarPorEmpresa(empresaId));
  }

  protected buscarPorId(id: number): void {
    this.mensagemErro.set('');

    this.doacaoService.buscarPorId(id).subscribe({
      next: (doacao) => {
        this.doacao.set(doacao);
      },
      error: (erro: HttpErrorResponse) => {
        if (this.tratarErroAuth(erro)) {
          return;
        }
        this.mensagemErro.set(this.obterMensagemErro(erro));
      },
    });
  }

  protected fecharDetalhe(): void {
    this.doacao.set(null);
  }

  protected salvar(): void {
    this.mensagemErro.set('');
    this.mensagemSucesso.set('');

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const dadosForm = this.formulario.getRawValue();
    const idEmpresa = this.empresaId ?? dadosForm.empresaId;

    const dadosDoacao: DoacaoRequest = {
      nomeAlimento: dadosForm.nomeAlimento.trim(),
      descricao: dadosForm.descricao.trim(),
      quantidade: Number(dadosForm.quantidade),
      quantidadeDisponivel: Number(dadosForm.quantidade),
      unidadeMedida: dadosForm.unidadeMedida.trim(),
      validade: dadosForm.validade,
      empresaId: Number(idEmpresa),
    };

    this.carregando.set(true);

    this.doacaoService.cadastrar(dadosDoacao).subscribe({
      next: (novaDoacao) => {
        this.doacoes.update((lista) => [novaDoacao, ...lista]);
        this.carregando.set(false);
        this.mensagemSucesso.set('Doação cadastrada com sucesso!');

        this.formulario.reset({
          nomeAlimento: '',
          descricao: '',
          quantidade: 1,
          unidadeMedida: '',
          validade: '',
          empresaId: this.empresaId ?? 0,
        });
      },
      error: (erro: HttpErrorResponse) => {
        this.carregando.set(false);

        if (this.tratarErroAuth(erro)) {
          return;
        }

        this.mensagemErro.set(this.obterMensagemErro(erro));
      },
    });
  }

  protected cancelarDoacao(id: number): void {
    const confirmado = window.confirm('Tem certeza de que deseja cancelar esta doação?');

    if (!confirmado) {
      return;
    }

    this.carregando.set(true);
    this.mensagemErro.set('');
    this.mensagemSucesso.set('');

    this.doacaoService.cancelar(id).subscribe({
      next: (atualizada) => {
        this.doacoes.update((lista) =>
          lista.map((item) => (item.id === atualizada.id ? atualizada : item)),
        );

        if (this.doacao()?.id === atualizada.id) {
          this.doacao.set(atualizada);
        }

        this.carregando.set(false);
        this.mensagemSucesso.set('Doação cancelada com sucesso.');
      },
      error: (erro: HttpErrorResponse) => {
        this.carregando.set(false);

        if (this.tratarErroAuth(erro)) {
          return;
        }

        this.mensagemErro.set(this.obterMensagemErro(erro));
      },
    });
  }

  protected sair(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  private executarListagem(requisicao: () => ReturnType<DoacaoService['listar']>): void {
    this.estado.set('carregando');
    this.mensagemErro.set('');

    requisicao().subscribe({
      next: (lista) => {
        this.doacoes.set(lista);
        this.estado.set('visualizacao');
      },
      error: (erro: HttpErrorResponse) => {
        if (this.tratarErroAuth(erro)) {
          return;
        }

        this.mensagemErro.set(this.obterMensagemErro(erro));
        this.estado.set('erro');
      },
    });
  }

  private tratarErroAuth(erro: HttpErrorResponse): boolean {
    if (erro.status === 401) {
      this.authService.logout();
      this.router.navigate(['/login']);
      return true;
    }

    return false;
  }

  private obterMensagemErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Não foi possível conectar ao servidor. Verifique se o backend está funcionando.';
    }

    const mensagemBackend = erro.error?.message;

    if (typeof mensagemBackend === 'string') {
      return mensagemBackend;
    }

    if (erro.status === 400) {
      return 'Confira os dados da doação e tente novamente.';
    }

    if (erro.status === 403) {
      return 'Você não tem permissão para realizar esta operação.';
    }

    if (erro.status === 404) {
      return 'A doação não foi encontrada.';
    }

    if (erro.status === 409) {
      return 'Não foi possível concluir a operação devido a um conflito de dados.';
    }

    return 'Ocorreu um erro inesperado. Tente novamente.';
  }
}
