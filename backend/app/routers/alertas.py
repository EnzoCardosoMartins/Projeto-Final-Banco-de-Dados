from fastapi import APIRouter, HTTPException, Query, status
from app.models.schemas import (
    AlertaCreate,
    AlertaOut,
    AlertaUpdate,
    IncidenteDetalheOut,
    PromoverAlertaRequest,
)
from app.repositories.alerta_repo import AlertaRepository
from app.repositories.incidente_repo import IncidenteRepository

router = APIRouter(prefix="/api/alertas", tags=["Alertas"])
repo = AlertaRepository()
incidente_repo = IncidenteRepository()


@router.get("", response_model=list[AlertaOut])
def listar_alertas(status_filtro: str | None = Query(None, alias="status")):
    return repo.list_all(status=status_filtro)


@router.post("", response_model=AlertaOut, status_code=status.HTTP_201_CREATED)
def criar_alerta(payload: AlertaCreate):
    return repo.create(payload)


@router.put("/{id_alerta}", response_model=AlertaOut)
def atualizar_alerta(id_alerta: int, payload: AlertaUpdate):
    updated = repo.update(id_alerta, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Alerta não encontrado.")
    return updated


@router.delete("/{id_alerta}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_alerta(id_alerta: int):
    if not repo.delete(id_alerta):
        raise HTTPException(status_code=404, detail="Alerta não encontrado.")


@router.post(
    "/{id_alerta}/promover",
    response_model=IncidenteDetalheOut,
    status_code=status.HTTP_201_CREATED,
)
def promover_alerta(id_alerta: int, payload: PromoverAlertaRequest):
    # validacoes e regras de negocio ficam em sp_promover_alerta (erros chegam via SIGNAL)
    id_incidente = repo.promover_para_incidente(id_alerta, payload)
    detalhes = incidente_repo.get_detalhes(id_incidente)
    if not detalhes:
        raise HTTPException(status_code=500, detail="Erro ao carregar o incidente criado.")
    return detalhes
