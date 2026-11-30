from datetime import date, datetime
from decimal import Decimal
from typing import Literal, Optional
from pydantic import BaseModel, Field


NivelEquipe = Literal["N1 - Triagem", "N2 - Resposta", "N3 - CSIRT/Especialista"]
Severidade = Literal["Baixa", "Média", "Alta", "Crítica"]
StatusAtivo = Literal["Ativo", "Isolado", "Em Manutenção", "Desativado"]
ResultadoAcesso = Literal["Sucesso", "Falha", "Bloqueado"]
StatusAlerta = Literal["Novo", "Em Triagem", "Convertido", "Falso Positivo", "Resolvido"]
StatusIncidente = Literal["Aberto", "Em Investigação", "Contido", "Escalado", "Encerrado"]
StatusCorrecao = Literal["Pendente", "Mitigada", "Corrigida"]


# --- Organizacao ---
class OrganizacaoBase(BaseModel):
    cnpj: str = Field(..., min_length=11, max_length=18)
    nome: str = Field(..., min_length=2, max_length=150)
    email: Optional[str] = Field(None, max_length=150)


class OrganizacaoCreate(OrganizacaoBase):
    pass


class OrganizacaoUpdate(OrganizacaoBase):
    pass


class OrganizacaoOut(OrganizacaoBase):
    id_organizacao: int


# --- Equipe ---
class EquipeBase(BaseModel):
    nome: str = Field(..., min_length=2, max_length=120)
    especialidade: Optional[str] = Field(None, max_length=120)
    nivel: NivelEquipe


class EquipeCreate(EquipeBase):
    pass


class EquipeUpdate(EquipeBase):
    pass


class EquipeOut(EquipeBase):
    id_equipe: int


# --- Analista ---
class AnalistaBase(BaseModel):
    id_equipe: int
    nome: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=150)
    cargo: Optional[str] = Field(None, max_length=100)
    nivel: Optional[str] = Field(None, max_length=50)


class AnalistaCreate(AnalistaBase):
    senha: str = Field(..., min_length=4, max_length=100)


class AnalistaUpdate(AnalistaBase):
    senha: Optional[str] = Field(None, min_length=4, max_length=100)


class AnalistaOut(AnalistaBase):
    id_analista: int
    nome_equipe: Optional[str] = None
    nivel_equipe: Optional[str] = None


# --- Ativo ---
class AtivoBase(BaseModel):
    id_organizacao: int
    nome: str = Field(..., min_length=2, max_length=120)
    tipo: Optional[str] = Field(None, max_length=80)
    ip: Optional[str] = Field(None, max_length=45)
    criticidade: Severidade
    status: StatusAtivo = "Ativo"


class AtivoCreate(AtivoBase):
    pass


class AtivoUpdate(AtivoBase):
    pass


class AtivoOut(AtivoBase):
    id_ativo: int
    nome_organizacao: Optional[str] = None
    total_vulnerabilidades: Optional[int] = 0


# --- Vulnerabilidade ---
class VulnerabilidadeBase(BaseModel):
    codigo_cve: str = Field(..., min_length=5, max_length=30)
    descricao: Optional[str] = None
    severidade: Severidade
    cvss: Optional[Decimal] = Field(None, ge=0, le=10)
    data_publicacao: Optional[date] = None


class VulnerabilidadeCreate(VulnerabilidadeBase):
    pass


class VulnerabilidadeUpdate(VulnerabilidadeBase):
    pass


class VulnerabilidadeOut(VulnerabilidadeBase):
    id_vulnerabilidade: int


# --- Ativo_Vulnerabilidade ---
class AtivoVulnerabilidadeLink(BaseModel):
    id_vulnerabilidade: int
    data_deteccao: Optional[date] = None
    status_correcao: StatusCorrecao = "Pendente"


class AtivoVulnerabilidadeUpdate(BaseModel):
    data_deteccao: Optional[date] = None
    status_correcao: StatusCorrecao


class AtivoVulnerabilidadeOut(BaseModel):
    id_ativo: int
    id_vulnerabilidade: int
    codigo_cve: str
    descricao: Optional[str] = None
    severidade: Severidade
    cvss: Optional[Decimal] = None
    data_deteccao: Optional[date] = None
    status_correcao: StatusCorrecao


# --- Acesso ---
class AcessoBase(BaseModel):
    id_organizacao: int
    sistema: Optional[str] = Field(None, max_length=100)
    usuario: Optional[str] = Field(None, max_length=100)
    ip: Optional[str] = Field(None, max_length=45)
    data_hora: Optional[datetime] = None
    tipo: Optional[str] = Field(None, max_length=80)
    resultado: ResultadoAcesso


class AcessoCreate(AcessoBase):
    pass


class AcessoOut(AcessoBase):
    id_acesso: int
    nome_organizacao: Optional[str] = None


# --- Alerta ---
class AlertaBase(BaseModel):
    id_acesso: Optional[int] = None
    descricao: Optional[str] = None
    status: StatusAlerta = "Novo"
    data_hora: Optional[datetime] = None
    tipo: Optional[str] = Field(None, max_length=100)
    severidade: Severidade


class AlertaCreate(AlertaBase):
    pass


class AlertaUpdate(AlertaBase):
    pass


class AlertaOut(AlertaBase):
    id_alerta: int
    acesso_sistema: Optional[str] = None
    acesso_usuario: Optional[str] = None
    acesso_ip: Optional[str] = None
    id_organizacao_sugerida: Optional[int] = None
    nome_organizacao_sugerida: Optional[str] = None


class PromoverAlertaRequest(BaseModel):
    id_organizacao: int
    id_equipe_responsavel: int
    titulo: str = Field(..., min_length=3, max_length=150)
    descricao: Optional[str] = None
    severidade: Severidade
    id_ativos: list[int] = Field(default_factory=list)
    id_analista: int
    tipo_acao: str = Field(default="Triagem e Contenção Inicial", max_length=100)
    descricao_acao: str = Field(
        default="Alerta validado pelo SOC e promovido formalmente para incidente com abertura de resposta."
    )
    resultado_acao: str = Field(default="Em andamento", max_length=150)


# --- Incidente ---
class IncidenteBase(BaseModel):
    id_organizacao: int
    id_alerta: Optional[int] = None
    id_equipe_responsavel: int
    titulo: str = Field(..., min_length=3, max_length=150)
    descricao: Optional[str] = None
    status: StatusIncidente = "Aberto"
    severidade: Severidade


class IncidenteCreate(IncidenteBase):
    id_ativos: list[int] = Field(default_factory=list)


class IncidenteUpdate(BaseModel):
    id_organizacao: int
    id_alerta: Optional[int] = None
    id_equipe_responsavel: int
    titulo: str = Field(..., min_length=3, max_length=150)
    descricao: Optional[str] = None
    status: StatusIncidente
    severidade: Severidade
    licoes_aprendidas: Optional[str] = None


class EncerrarIncidenteRequest(BaseModel):
    id_analista: int
    licoes_aprendidas: str = Field(..., min_length=5)


class IncidenteOut(IncidenteBase):
    id_incidente: int
    data_abertura: Optional[datetime] = None
    data_encerramento: Optional[datetime] = None
    licoes_aprendidas: Optional[str] = None
    nome_organizacao: Optional[str] = None
    nome_equipe: Optional[str] = None
    nivel_equipe: Optional[str] = None
    total_ativos: Optional[int] = 0
    total_evidencias: Optional[int] = 0


# --- Evidencia ---
class EvidenciaOut(BaseModel):
    id_evidencia: int
    id_incidente: int
    id_analista: int
    descricao: Optional[str] = None
    nome_arquivo: str
    tipo_mime: str
    hash_arquivo: str
    tamanho_bytes: Optional[int] = None
    data_coleta: Optional[datetime] = None
    nome_analista: Optional[str] = None
    titulo_incidente: Optional[str] = None


# --- Acao_Resposta ---
class AcaoRespostaBase(BaseModel):
    id_incidente: int
    id_analista: int
    tipo: Optional[str] = Field(None, max_length=100)
    descricao: Optional[str] = None
    resultado: Optional[str] = Field(None, max_length=150)
    equipes_ids: list[int] = Field(default_factory=list)


class AcaoRespostaCreate(AcaoRespostaBase):
    pass


class AcaoRespostaUpdate(BaseModel):
    id_analista: int
    tipo: Optional[str] = Field(None, max_length=100)
    descricao: Optional[str] = None
    resultado: Optional[str] = Field(None, max_length=150)
    equipes_ids: list[int] = Field(default_factory=list)


class AcaoRespostaOut(BaseModel):
    id_acao: int
    id_incidente: int
    id_analista: int
    tipo: Optional[str] = None
    descricao: Optional[str] = None
    data_hora: Optional[datetime] = None
    resultado: Optional[str] = None
    nome_analista: Optional[str] = None
    equipes_nomes: list[str] = Field(default_factory=list)
    equipes_ids: list[int] = Field(default_factory=list)


# --- Historico_Incidente ---
class HistoricoIncidenteOut(BaseModel):
    id_historico: int
    id_incidente: int
    id_analista: Optional[int] = None
    evento: str
    detalhes: Optional[str] = None
    data_registro: Optional[datetime] = None
    nome_analista: Optional[str] = None


# --- Detalhe completo do Incidente ---
class IncidenteDetalheOut(IncidenteOut):
    ativos: list[AtivoOut] = Field(default_factory=list)
    acoes: list[AcaoRespostaOut] = Field(default_factory=list)
    evidencias: list[EvidenciaOut] = Field(default_factory=list)
    historico: list[HistoricoIncidenteOut] = Field(default_factory=list)


# --- Dashboard (VIEW vw_incidentes_criticos_abertos) ---
class IncidenteCriticoViewOut(BaseModel):
    id_incidente: int
    titulo: str
    descricao: Optional[str] = None
    status: StatusIncidente
    severidade: Severidade
    data_abertura: Optional[datetime] = None
    id_organizacao: int
    nome_organizacao: str
    cnpj_organizacao: str
    id_equipe_responsavel: int
    nome_equipe: str
    nivel_equipe: NivelEquipe
    total_ativos_afetados: int
    total_evidencias: int
