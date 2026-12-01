from fastapi import APIRouter, HTTPException, status
from app.models.schemas import AcaoRespostaCreate, AcaoRespostaOut
from app.repositories.acao_resposta_repo import AcaoRespostaRepository

router = APIRouter(prefix="/api/acoes-resposta", tags=["Ações de Resposta"])
repo = AcaoRespostaRepository()


@router.post("", response_model=AcaoRespostaOut, status_code=status.HTTP_201_CREATED)
def criar_acao(payload: AcaoRespostaCreate):
    return repo.create(payload)


@router.delete("/{id_acao}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_acao(id_acao: int):
    if not repo.delete(id_acao):
        raise HTTPException(status_code=404, detail="Ação de resposta não encontrada.")
