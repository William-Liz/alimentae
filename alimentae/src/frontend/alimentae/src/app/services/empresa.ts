
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EmpresaRequest {
  nome: string;
  email: string;
  senha: string;
  // Acrescente aqui os campos exigidos pelo seu DTO.
}

export interface EmpresaResponse {
  id: number;
  nome: string;
  // Acrescente aqui os campos devolvidos pelo seu DTO.
}

@Injectable({
  providedIn: 'root'
})
export class EmpresaService {

  private apiUrl = 'http://localhost:8080/api/empresas';

  constructor(private http: HttpClient) {}

  listar(): Observable<EmpresaResponse[]> {
    return this.http.get<EmpresaResponse[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<EmpresaResponse> {
    return this.http.get<EmpresaResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  atualizar(id: number, empresa: Partial<EmpresaRequest>): Observable<EmpresaResponse> {
    return this.http.put<EmpresaResponse>(
      `${this.apiUrl}/${id}`,
      empresa
    );
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}
