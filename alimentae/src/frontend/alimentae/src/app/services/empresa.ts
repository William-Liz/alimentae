import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EmpresaRequest {
  nomeFantasia: string;
  cnpj: string;
  endereco: string;
  telefone: string;
}

export interface EmpresaResponse {
  id: number;
  nomeFantasia: string;
  cnpj: string;
  endereco: string;
  telefone: string;
  usuarioId: number;
}

@Injectable({
  providedIn: 'root'
})
export class EmpresaService {

  private apiUrl = 'http://localhost:8080/api/empresas';

  constructor(private http: HttpClient) {}

  // Cadastrar empresa
  cadastrar(empresa: EmpresaRequest): Observable<EmpresaResponse> {
    return this.http.post<EmpresaResponse>(
      this.apiUrl,
      empresa
    );
  }

  // Buscar empresa do usuário autenticado
  buscarMinhaEmpresa(): Observable<EmpresaResponse> {
    return this.http.get<EmpresaResponse>(
      `${this.apiUrl}/me`
    );
  }

  // Atualizar empresa do usuário autenticado
  atualizar(empresa: EmpresaRequest): Observable<EmpresaResponse> {
    return this.http.put<EmpresaResponse>(
      `${this.apiUrl}/me`,
      empresa
    );
  }

  // Excluir empresa do usuário autenticado
  excluir(): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/me`
    );
  }
}
