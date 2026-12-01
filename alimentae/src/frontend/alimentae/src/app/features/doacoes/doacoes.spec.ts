import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '../../core/auth/auth.service';
import { DoacaoResponse } from './doacao.models';
import { Doacoes } from './doacoes';

describe('Doacoes', () => {
  let component: Doacoes;
  let fixture: ComponentFixture<Doacoes>;
  let httpMock: HttpTestingController;

  const doacaoExemplo: DoacaoResponse = {
    id: 1,
    nomeAlimento: 'Arroz integral',
    descricao: 'Pacotes fechados de 1kg',
    quantidade: 10,
    quantidadeDisponivel: 10,
    unidadeMedida: 'KG',
    validade: '2099-12-31',
    dataCadastro: '2026-12-01T10:00:00',
    status: 'DISPONIVEL',
    empresaId: 7,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Doacoes],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Doacoes);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve criar o componente, listar doações e preencher empresaId da empresa autenticada', () => {
    fixture.detectChanges();

    const reqEmpresa = httpMock.expectOne('/api/empresas/me');
    expect(reqEmpresa.request.method).toBe('GET');
    reqEmpresa.flush({
      id: 7,
      nomeFantasia: 'Mercado Central',
      cnpj: '12345678000199',
      endereco: 'Rua A, 100',
      telefone: '11999999999',
      usuarioId: 2,
    });

    const reqDoacoes = httpMock.expectOne('/api/doacao');
    expect(reqDoacoes.request.method).toBe('GET');
    reqDoacoes.flush([doacaoExemplo]);

    fixture.detectChanges();

    const html = fixture.nativeElement as HTMLElement;
    expect(component).toBeTruthy();
    expect(html.textContent).toContain('Arroz integral');
    expect(html.textContent).toContain('Desta Empresa');
  });

  it('deve cadastrar uma doação no endpoint /api/doacao e atualizar a listagem', () => {
    fixture.detectChanges();

    httpMock.expectOne('/api/empresas/me').flush({
      id: 7,
      nomeFantasia: 'Mercado Central',
      cnpj: '12345678000199',
      endereco: 'Rua A, 100',
      telefone: '11999999999',
      usuarioId: 2,
    });
    httpMock.expectOne('/api/doacao').flush([]);
    fixture.detectChanges();

    const form = (component as unknown as { formulario: Doacoes['formulario'] }).formulario;
    form.patchValue({
      nomeAlimento: 'Feijão carioca',
      descricao: 'Sacos lacrados',
      quantidade: 5,
      unidadeMedida: 'KG',
      validade: '2099-12-31',
    });

    (component as unknown as { salvar: () => void }).salvar();

    const reqPost = httpMock.expectOne('/api/doacao');
    expect(reqPost.request.method).toBe('POST');
    expect(reqPost.request.body).toEqual({
      nomeAlimento: 'Feijão carioca',
      descricao: 'Sacos lacrados',
      quantidade: 5,
      quantidadeDisponivel: 5,
      unidadeMedida: 'KG',
      validade: '2099-12-31',
      empresaId: 7,
    });

    reqPost.flush({
      ...doacaoExemplo,
      id: 2,
      nomeAlimento: 'Feijão carioca',
      descricao: 'Sacos lacrados',
      quantidade: 5,
      quantidadeDisponivel: 5,
    });
    fixture.detectChanges();

    const html = fixture.nativeElement as HTMLElement;
    expect(html.textContent).toContain('Doação cadastrada com sucesso!');
    expect(html.textContent).toContain('Feijão carioca');
    expect(form.controls.empresaId.value).toBe(7);
  });

  it('deve exibir erro quando a listagem de doações falhar', () => {
    fixture.detectChanges();

    httpMock.expectOne('/api/empresas/me').flush({}, { status: 404, statusText: 'Not Found' });
    httpMock
      .expectOne('/api/doacao')
      .flush({ message: 'Erro ao listar doações.' }, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    const html = fixture.nativeElement as HTMLElement;
    expect(html.textContent).toContain('Erro ao listar doações.');
  });

  it('deve listar apenas doações disponíveis e ocultar cadastro/cancelamento para ONG', () => {
    const authService = TestBed.inject(AuthService);
    authService.tipoUsuario.set('ONG');

    fixture.detectChanges();

    const reqDisponiveis = httpMock.expectOne('/api/doacao/disponiveis');
    expect(reqDisponiveis.request.method).toBe('GET');
    reqDisponiveis.flush([doacaoExemplo]);
    fixture.detectChanges();

    const html = fixture.nativeElement as HTMLElement;
    expect(html.textContent).toContain('Doações Disponíveis');
    expect(html.textContent).toContain('Arroz integral');
    expect(html.querySelector('.cadastro-section')).toBeNull();
    expect(html.querySelector('.filtros')).toBeNull();
    expect(html.textContent).not.toContain('Cancelar');
  });
});
