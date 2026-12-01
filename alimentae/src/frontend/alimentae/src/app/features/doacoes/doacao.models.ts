export type UnidadeMedida = 'KG' | 'GRAMA' | 'LITRO' | 'MILILITRO' | 'UNIDADE' | 'PACOTE' | 'CAIXA';

export type StatusDoacao = 'DISPONIVEL' | 'ESGOTADA' | 'CANCELADA';

export interface DoacaoRequest {
  nomeAlimento: string;
  descricao: string;
  quantidade: number;
  quantidadeDisponivel: number;
  unidadeMedida: UnidadeMedida;
  validade: string;
  empresaId: number;
}

export interface DoacaoResponse {
  id: number;
  nomeAlimento: string;
  descricao: string;
  quantidade: number;
  quantidadeDisponivel: number;
  unidadeMedida: UnidadeMedida;
  validade: string;
  dataCadastro: string;
  status: StatusDoacao;
  empresaId: number;
}
