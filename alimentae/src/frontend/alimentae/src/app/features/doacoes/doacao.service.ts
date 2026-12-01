import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { DoacaoRequest, DoacaoResponse } from "../../services/doacao";
import { Observable } from "rxjs";

@Injectable({
  providedIn: 'root',
})

export class DoacaoService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = '/api/doacoes';

    cadastrar(
        dados: DoacaoRequest,
      ): Observable<DoacaoResponse> {
        return this.http.post<DoacaoResponse>(
          this.apiUrl,
          dados,
        );
    }

    listar(): Observable<DoacaoResponse[]> {
      return this.http.get<DoacaoResponse[]>(this.apiUrl);
    }

    listarDisponiveis(): Observable<DoacaoResponse[]> {
      return this.http.get<DoacaoResponse[]>(`${this.apiUrl}/disponiveis`);
    }

    buscarPorId(id: number): Observable<DoacaoResponse> {
      return this.http.get<DoacaoResponse>(`${this.apiUrl}/${id}`);
    }

    listarPorEmpresa(empresaId: number): Observable<DoacaoResponse[]> {
      return this.http.get<DoacaoResponse[]>(`${this.apiUrl}/empresa/${empresaId}`);
    }

    cancelar(id: number): Observable<DoacaoResponse> {
        return this.http.patch<DoacaoResponse>(`${this.apiUrl}/${id}/cancelar`, {});
    }
}
