from fastapi import APIRouter, HTTPException, Query, status
from app.models.schemas import (
    AtivoCreate,
    AtivoOut,
    AtivoUpdate,
    AtivoVulnerabilidadeLink,
    AtivoVulnerabilidadeOut,
    AtivoVulnerabilidadeUpdate,
)
from app.repositories.ativo_repo import AtivoRepository

router = APIRouter(prefix="/api/ativos", tags=["Ativos"])
repo = AtivoRepository()


@router.get("", response_model=list[AtivoOut])
def listar_ativos(id_organizacao: int | None = Query(None)):
    return repo.list_all(id_organizacao=id_organizacao)


@router.get("/{id_ativo}", response_model=AtivoOut)
def obter_ativo(id_ativo: int):
    row = repo.get_by_id(id_ativo)
    if not row:
        raise HTTPException(status_code=404, detail="Ativo não encontrado.")
    return row


@router.post("", response_model=AtivoOut, status_code=status.HTTP_201_CREATED)
def criar_ativo(payload: AtivoCreate):
    return repo.create(payload)


@router.put("/{id_ativo}", response_model=AtivoOut)
def atualizar_ativo(id_ativo: int, payload: AtivoUpdate):
    updated = repo.update(id_ativo, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Ativo não encontrado.")
    return updated


@router.delete("/{id_ativo}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_ativo(id_ativo: int):
    if not repo.delete(id_ativo):
        raise HTTPException(status_code=404, detail="Ativo não encontrado.")


@router.get("/{id_ativo}/vulnerabilidades", response_model=list[AtivoVulnerabilidadeOut])
def listar_vulnerabilidades_do_ativo(id_ativo: int):
    if not repo.get_by_id(id_ativo):
        raise HTTPException(status_code=404, detail="Ativo não encontrado.")
    return repo.list_vulnerabilidades(id_ativo)


@router.post(
    "/{id_ativo}/vulnerabilidades",
    response_model=list[AtivoVulnerabilidadeOut],
    status_code=status.HTTP_201_CREATED,
)
def vincular_vulnerabilidade(id_ativo: int, payload: AtivoVulnerabilidadeLink):
    return repo.link_vulnerabilidade(id_ativo, payload)


@router.put(
    "/{id_ativo}/vulnerabilidades/{id_vulnerabilidade}",
    response_model=list[AtivoVulnerabilidadeOut],
)
def atualizar_status_vulnerabilidade(
    id_ativo: int, id_vulnerabilidade: int, payload: AtivoVulnerabilidadeUpdate
):
    res = repo.update_vulnerabilidade(id_ativo, id_vulnerabilidade, payload)
    if res is None:
        raise HTTPException(status_code=404, detail="Vínculo ativo-vulnerabilidade não encontrado.")
    return res


@router.delete(
    "/{id_ativo}/vulnerabilidades/{id_vulnerabilidade}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def desvincular_vulnerabilidade(id_ativo: int, id_vulnerabilidade: int):
    if not repo.unlink_vulnerabilidade(id_ativo, id_vulnerabilidade):
        raise HTTPException(status_code=404, detail="Vínculo ativo-vulnerabilidade não encontrado.")
