
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OngRequest {
  nome: string;
  cnpj: string;
  endereco: string;
  areaAtuacao: string;
  telefone: string;
}

export interface OngResponse {
  id: number;
  nome: string;
  cnpj: string;
  endereco: string;
  areaAtuacao: string;
  telefone: string;
  usuarioId: number;
}

@Injectable({
  providedIn: 'root'
})
export class OngService {

  private apiUrl = 'http://localhost:8080/api/ongs';

  constructor(private http: HttpClient) {}

  cadastrar(ong: OngRequest): Observable<OngResponse> {
    return this.http.post<OngResponse>(
      this.apiUrl,
      ong
    );
  }

  listar(): Observable<OngResponse[]> {
    return this.http.get<OngResponse[]>(
      this.apiUrl
    );
  }

  buscarPorId(id: number): Observable<OngResponse> {
    return this.http.get<OngResponse>(
      `${this.apiUrl}/${id}`
    );
  }

  atualizar(id: number, ong: OngRequest): Observable<OngResponse> {
    return this.http.put<OngResponse>(
      `${this.apiUrl}/${id}`,
      ong
    );
  }
}
