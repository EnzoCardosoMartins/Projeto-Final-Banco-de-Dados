from fastapi import APIRouter, HTTPException, Query, status
from app.models.schemas import (
    EncerrarIncidenteRequest,
    IncidenteCreate,
    IncidenteDetalheOut,
    IncidenteOut,
    IncidenteUpdate,
)
from app.repositories.incidente_repo import IncidenteRepository

router = APIRouter(prefix="/api/incidentes", tags=["Incidentes"])
repo = IncidenteRepository()


@router.get("", response_model=list[IncidenteOut])
def listar_incidentes(
    status_filtro: str | None = Query(None, alias="status"),
    severidade: str | None = Query(None),
):
    return repo.list_all(status=status_filtro, severidade=severidade)


@router.get("/{id_incidente}", response_model=IncidenteDetalheOut)
def obter_incidente(id_incidente: int):
    detalhes = repo.get_detalhes(id_incidente)
    if not detalhes:
        raise HTTPException(status_code=404, detail="Incidente não encontrado.")
    return detalhes


@router.post("", response_model=IncidenteDetalheOut, status_code=status.HTTP_201_CREATED)
def criar_incidente(payload: IncidenteCreate):
    created = repo.create(payload)
    return repo.get_detalhes(created["id_incidente"])


@router.put("/{id_incidente}", response_model=IncidenteOut)
def atualizar_incidente(id_incidente: int, payload: IncidenteUpdate):
    updated = repo.update(id_incidente, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Incidente não encontrado.")
    return updated


@router.delete("/{id_incidente}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_incidente(id_incidente: int):
    if not repo.delete(id_incidente):
        raise HTTPException(status_code=404, detail="Incidente não encontrado.")


@router.post("/{id_incidente}/ativos/{id_ativo}", response_model=IncidenteDetalheOut)
def vincular_ativo_incidente(id_incidente: int, id_ativo: int):
    if not repo.get_by_id(id_incidente):
        raise HTTPException(status_code=404, detail="Incidente não encontrado.")
    repo.link_ativo(id_incidente, id_ativo)
    return repo.get_detalhes(id_incidente)


@router.delete("/{id_incidente}/ativos/{id_ativo}", response_model=IncidenteDetalheOut)
def desvincular_ativo_incidente(id_incidente: int, id_ativo: int):
    if not repo.get_by_id(id_incidente):
        raise HTTPException(status_code=404, detail="Incidente não encontrado.")
    repo.unlink_ativo(id_incidente, id_ativo)
    return repo.get_detalhes(id_incidente)


@router.post("/{id_incidente}/encerrar", response_model=IncidenteDetalheOut)
def encerrar_incidente(id_incidente: int, payload: EncerrarIncidenteRequest):
    atual = repo.get_by_id(id_incidente)
    if not atual:
        raise HTTPException(status_code=404, detail="Incidente não encontrado.")
    if atual["status"] == "Encerrado":
        raise HTTPException(status_code=400, detail="Este incidente já está encerrado.")
    return repo.encerrar_via_procedure(
        id_incidente=id_incidente,
        id_analista=payload.id_analista,
        licoes_aprendidas=payload.licoes_aprendidas,
    )
