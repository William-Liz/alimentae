import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { OngService } from './ong';

describe('OngService', () => {
  let service: OngService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });

    service = TestBed.inject(OngService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});