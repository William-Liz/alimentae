export interface DoacoeRequest {
    nomeAlimento: string;
    descricao: string;
    quantidade: number;
    quantidadeDisponivel: number;
    unidadeMedida: string;
    validade: string;
    empresaId: number;
}

export interface DoacoeResponse {
    id: number;
    nomeAlimento: string;
    descricao: string;
    quantidade: number;
    quantidadeDisponivel: number;
    unidadeMedida: string;
    validade: string;
    dataCadastro: string;
    statusDoacao: string;
    empresaId: number;
}