from fastapi import APIRouter, HTTPException, Query, status
from app.models.schemas import AcaoRespostaCreate, AcaoRespostaOut, AcaoRespostaUpdate
from app.repositories.acao_resposta_repo import AcaoRespostaRepository

router = APIRouter(prefix="/api/acoes-resposta", tags=["Ações de Resposta"])
repo = AcaoRespostaRepository()


@router.get("", response_model=list[AcaoRespostaOut])
def listar_acoes(id_incidente: int | None = Query(None)):
    return repo.list_all(id_incidente=id_incidente)


@router.get("/{id_acao}", response_model=AcaoRespostaOut)
def obter_acao(id_acao: int):
    row = repo.get_by_id(id_acao)
    if not row:
        raise HTTPException(status_code=404, detail="Ação de resposta não encontrada.")
    return row


@router.post("", response_model=AcaoRespostaOut, status_code=status.HTTP_201_CREATED)
def criar_acao(payload: AcaoRespostaCreate):
    return repo.create(payload)


@router.put("/{id_acao}", response_model=AcaoRespostaOut)
def atualizar_acao(id_acao: int, payload: AcaoRespostaUpdate):
    updated = repo.update(id_acao, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Ação de resposta não encontrada.")
    return updated


@router.delete("/{id_acao}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_acao(id_acao: int):
    if not repo.delete(id_acao):
        raise HTTPException(status_code=404, detail="Ação de resposta não encontrada.")
