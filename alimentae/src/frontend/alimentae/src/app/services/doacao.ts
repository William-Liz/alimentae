
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DoacaoRequest {
  nomeAlimento: string;
  descricao: string;
  quantidade: number;
  quantidadeDisponivel: number;
  unidadeMedida: string;
  validade: string;
  empresaId: number;
}

export interface DoacaoResponse {
  id: number;
  nomeAlimento: string;
  descricao: string;
  quantidade: number;
  quantidadeDisponivel: number;
  unidadeMedida: string;
  validade: string;
  dataCadastro: string;
  status: string;
  empresaId: number;
}

@Injectable({
  providedIn: 'root'
})
export class DoacaoService {

  private apiUrl = 'http://localhost:8080/Api/doacao';

  constructor(private http: HttpClient) {}

  cadastrar(doacao: DoacaoRequest): Observable<DoacaoResponse> {
    return this.http.post<DoacaoResponse>(
      this.apiUrl,
      doacao
    );
  }

  listar(): Observable<DoacaoResponse[]> {
    return this.http.get<DoacaoResponse[]>(
      this.apiUrl
    );
  }

  listarDisponiveis(): Observable<DoacaoResponse[]> {
    return this.http.get<DoacaoResponse[]>(
      `${this.apiUrl}/disponiveis`
    );
  }

  buscarPorId(id: number): Observable<DoacaoResponse> {
    return this.http.get<DoacaoResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  listarPorEmpresa(empresaId: number): Observable<DoacaoResponse[]> {
    return this.http.get<DoacaoResponse[]>(
      `${this.apiUrl}/empresa/${empresaId}`
    );
  }

  cancelar(id: number): Observable<DoacaoResponse> {
    return this.http.patch<DoacaoResponse>(
      `${this.apiUrl}/${id}/cancelar`,
      {}
    );
  }
}
