import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { DoacaoService } from './doacao';

describe('DoacaoService', () => {
  let service: DoacaoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });

    service = TestBed.inject(DoacaoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});