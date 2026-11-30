import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { SolicitacaoService } from './solicitacao';

describe('SolicitacaoService', () => {
  let service: SolicitacaoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });

    service = TestBed.inject(SolicitacaoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});