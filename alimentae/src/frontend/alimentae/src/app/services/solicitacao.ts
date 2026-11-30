import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface SolicitacaoRequest {
  doacaoId: number;
  quantidadeSolicitada: number;
}

export interface SolicitacaoResponse {
  id: number;
  quantidadeSolicitada: number;
  dataSolicitacao: string;
  status: string;
  ongId: number;
  doacaoId: number;
}

@Injectable({
  providedIn: 'root'
})
export class SolicitacaoService {

  private apiUrl = 'http://localhost:8080/api/solicitacoes';

  constructor(private http: HttpClient) {}

  // Criar solicitação
  criar(dados: SolicitacaoRequest): Observable<SolicitacaoResponse> {
    return this.http.post<SolicitacaoResponse>(this.apiUrl, dados);
  }

  // Listar solicitações do usuário autenticado
  listar(): Observable<SolicitacaoResponse[]> {
    return this.http.get<SolicitacaoResponse[]>(this.apiUrl);
  }

  // Buscar solicitação por ID
  buscarPorId(id: number): Observable<SolicitacaoResponse> {
    return this.http.get<SolicitacaoResponse>(`${this.apiUrl}/${id}`);
  }

  // Listar solicitações da ONG autenticada
  listarPorOng(): Observable<SolicitacaoResponse[]> {
    return this.http.get<SolicitacaoResponse[]>(`${this.apiUrl}/ong`);
  }

  // Listar solicitações relacionadas a uma doação
  listarPorDoacao(doacaoId: number): Observable<SolicitacaoResponse[]> {
    return this.http.get<SolicitacaoResponse[]>(
      `${this.apiUrl}/doacao/${doacaoId}`
    );
  }

  // Listar solicitações por status
  listarPorStatus(status: string): Observable<SolicitacaoResponse[]> {
    return this.http.get<SolicitacaoResponse[]>(
      `${this.apiUrl}/status/${status}`
    );
  }

  // Aprovar solicitação
  aprovar(id: number): Observable<SolicitacaoResponse> {
    return this.http.post<SolicitacaoResponse>(
      `${this.apiUrl}/${id}/aprovar`, {}
    );
  }

  // Recusar solicitação
  recusar(id: number): Observable<SolicitacaoResponse> {
    return this.http.post<SolicitacaoResponse>(
      `${this.apiUrl}/${id}/recusar`, {}
    );
  }

  // Cancelar solicitação (ONG)
  cancelar(id: number): Observable<SolicitacaoResponse> {
    return this.http.post<SolicitacaoResponse>(
      `${this.apiUrl}/${id}/cancelar`, {}
    );
  }

  // Concluir solicitação (ONG)
  concluir(id: number): Observable<SolicitacaoResponse> {
    return this.http.post<SolicitacaoResponse>(
      `${this.apiUrl}/${id}/concluir`, {}
    );
  }
}