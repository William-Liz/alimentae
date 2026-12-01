import { HttpErrorResponse } from '@angular/common/http';
import { Component, Input, OnInit, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';

import { Footer } from '../../components/footer/footer';
import { Header } from '../../components/header/header';
import { AuthService } from '../../core/auth/auth.service';
import { EmpresaService } from '../empresas/empresa.service';
import { DoacaoRequest, DoacaoResponse, UnidadeMedida } from './doacao.models';
import { DoacaoService } from './doacao.service';

type FiltroDoacao = 'todas' | 'disponiveis' | 'empresa';

type EstadoDoacao = 'carregando' | 'visualizacao' | 'erro';

function obterDataHojeIso(): string {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

const validarDataValidade: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  if (!control.value) {
    return null;
  }

  return String(control.value) < obterDataHojeIso() ? { validadeExpirada: true } : null;
};

@Component({
  imports: [Header, ReactiveFormsModule, Footer],
  selector: 'app-doacoes',
  styleUrl: './doacoes.css',
  templateUrl: './doacoes.html',
})
export class Doacoes implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly doacaoService = inject(DoacaoService);
  private readonly empresaService = inject(EmpresaService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  @Input() empresaId?: number;

  protected readonly unidadesMedida: readonly { valor: UnidadeMedida; label: string }[] = [
    { valor: 'KG', label: 'Quilograma (KG)' },
    { valor: 'GRAMA', label: 'Grama (GRAMA)' },
    { valor: 'LITRO', label: 'Litro (LITRO)' },
    { valor: 'MILILITRO', label: 'Mililitro (MILILITRO)' },
    { valor: 'UNIDADE', label: 'Unidade (UNIDADE)' },
    { valor: 'PACOTE', label: 'Pacote (PACOTE)' },
    { valor: 'CAIXA', label: 'Caixa (CAIXA)' },
  ];

  protected readonly dataMinima = obterDataHojeIso();
  protected readonly ehOng = computed(() => this.authService.tipoUsuario() === 'ONG');

  protected readonly doacoes = signal<DoacaoResponse[]>([]);
  protected readonly doacao = signal<DoacaoResponse | null>(null);
  protected readonly filtroAtual = signal<FiltroDoacao>('todas');
  protected readonly estado = signal<EstadoDoacao>('carregando');
  protected readonly empresaIdAtivo = signal<number | null>(null);
  protected readonly empresaNaoCadastrada = signal(false);

  protected readonly carregando = signal(false);
  protected readonly mensagemErro = signal('');
  protected readonly mensagemSucesso = signal('');

  protected readonly formulario = this.formBuilder.nonNullable.group({
    nomeAlimento: ['', [Validators.required, Validators.maxLength(120), Validators.pattern(/\S/)]],
    descricao: ['', [Validators.maxLength(255)]],
    quantidade: [1, [Validators.required, Validators.min(0.01)]],
    quantidadeDisponivel: [1, [Validators.required, Validators.min(0.01)]],
    unidadeMedida: ['' as UnidadeMedida | '', [Validators.required]],
    validade: ['', [Validators.required, validarDataValidade]],
    empresaId: [0, [Validators.required, Validators.min(1)]],
  });

  ngOnInit(): void {
    if (this.ehOng()) {
      this.carregarDisponiveis();
      return;
    }

    if (this.empresaId) {
      this.empresaIdAtivo.set(this.empresaId);
      this.formulario.patchValue({ empresaId: this.empresaId });
      this.carregarPorEmpresa(this.empresaId);
      return;
    }

    this.carregarEmpresaAutenticada();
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

  protected recarregarListagem(): void {
    const filtro = this.filtroAtual();

    if (filtro === 'disponiveis') {
      this.carregarDisponiveis();
      return;
    }

    if (filtro === 'empresa') {
      const idEmpresa = this.empresaId ?? this.empresaIdAtivo();
      if (idEmpresa) {
        this.carregarPorEmpresa(idEmpresa);
        return;
      }
    }

    this.carregarTodas();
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
    if (this.ehOng()) {
      return;
    }

    this.mensagemErro.set('');
    this.mensagemSucesso.set('');

    const idEmpresaResolvido = this.empresaId ?? this.empresaIdAtivo();
    if (idEmpresaResolvido && this.formulario.controls.empresaId.value !== idEmpresaResolvido) {
      this.formulario.patchValue({ empresaId: idEmpresaResolvido });
    }

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const dadosForm = this.formulario.getRawValue();
    const unidadeMedida = dadosForm.unidadeMedida;

    if (!unidadeMedida) {
      this.formulario.controls.unidadeMedida.markAsTouched();
      return;
    }

    const idEmpresa = idEmpresaResolvido ?? Number(dadosForm.empresaId);
    const quantidade = Number(dadosForm.quantidade);

    const dadosDoacao: DoacaoRequest = {
      nomeAlimento: dadosForm.nomeAlimento.trim(),
      descricao: dadosForm.descricao.trim(),
      quantidade,
      quantidadeDisponivel: quantidade,
      unidadeMedida,
      validade: dadosForm.validade,
      empresaId: Number(idEmpresa),
    };

    this.carregando.set(true);

    this.doacaoService.cadastrar(dadosDoacao).subscribe({
      next: (novaDoacao) => {
        const filtro = this.filtroAtual();
        const pertenceAoFiltro =
          filtro === 'todas' ||
          (filtro === 'disponiveis' &&
            novaDoacao.status === 'DISPONIVEL' &&
            novaDoacao.quantidadeDisponivel > 0) ||
          (filtro === 'empresa' && idEmpresaResolvido === novaDoacao.empresaId);

        if (pertenceAoFiltro) {
          this.doacoes.update((lista) => [
            novaDoacao,
            ...lista.filter((item) => item.id !== novaDoacao.id),
          ]);
          this.estado.set('visualizacao');
        } else {
          this.recarregarListagem();
        }

        this.carregando.set(false);
        this.mensagemSucesso.set('Doação cadastrada com sucesso!');

        this.formulario.reset({
          nomeAlimento: '',
          descricao: '',
          quantidade: 1,
          unidadeMedida: '',
          validade: '',
          empresaId: idEmpresaResolvido ?? 0,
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
    if (this.ehOng()) {
      return;
    }

    const confirmado = window.confirm('Tem certeza de que deseja cancelar esta doação?');

    if (!confirmado) {
      return;
    }

    this.carregando.set(true);
    this.mensagemErro.set('');
    this.mensagemSucesso.set('');

    this.doacaoService.cancelar(id).subscribe({
      next: (atualizada) => {
        if (this.filtroAtual() === 'disponiveis') {
          this.doacoes.update((lista) => lista.filter((item) => item.id !== atualizada.id));
        } else {
          this.doacoes.update((lista) =>
            lista.map((item) => (item.id === atualizada.id ? atualizada : item)),
          );
        }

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

  private carregarEmpresaAutenticada(): void {
    this.empresaService.buscarMinhaEmpresa().subscribe({
      next: (empresa) => {
        this.empresaIdAtivo.set(empresa.id);
        this.empresaNaoCadastrada.set(false);
        this.formulario.patchValue({ empresaId: empresa.id });
      },
      error: (erro: HttpErrorResponse) => {
        if (this.tratarErroAuth(erro)) {
          return;
        }

        if (erro.status === 404) {
          this.empresaNaoCadastrada.set(true);
        }
      },
    });
  }

  private executarListagem(requisicao: () => ReturnType<DoacaoService['listar']>): void {
    this.estado.set('carregando');
    this.mensagemErro.set('');

    requisicao().subscribe({
      next: (lista) => {
        this.doacoes.set(Array.isArray(lista) ? lista : []);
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

    if (typeof mensagemBackend === 'string' && mensagemBackend.trim().length > 0) {
      return mensagemBackend;
    }

    if (typeof erro.error === 'string' && erro.error.trim().length > 0) {
      return erro.error;
    }

    if (erro.status === 400) {
      return 'Confira os dados da doação e tente novamente.';
    }

    if (erro.status === 403) {
      return 'Você não tem permissão para realizar esta operação.';
    }

    if (erro.status === 404) {
      return 'A doação ou empresa informada não foi encontrada.';
    }

    if (erro.status === 409) {
      return 'Não foi possível concluir a operação devido a um conflito de dados.';
    }

    return 'Ocorreu um erro inesperado. Tente novamente.';
  }
}
