from fastapi import APIRouter, HTTPException, status
from app.models.schemas import AnalistaCreate, AnalistaOut, AnalistaUpdate
from app.repositories.analista_repo import AnalistaRepository

router = APIRouter(prefix="/api/analistas", tags=["Analistas"])
repo = AnalistaRepository()


@router.get("", response_model=list[AnalistaOut])
def listar_analistas():
    return repo.list_all()


@router.get("/{id_analista}", response_model=AnalistaOut)
def obter_analista(id_analista: int):
    row = repo.get_by_id(id_analista)
    if not row:
        raise HTTPException(status_code=404, detail="Analista não encontrado.")
    return row


@router.post("", response_model=AnalistaOut, status_code=status.HTTP_201_CREATED)
def criar_analista(payload: AnalistaCreate):
    return repo.create(payload)


@router.put("/{id_analista}", response_model=AnalistaOut)
def atualizar_analista(id_analista: int, payload: AnalistaUpdate):
    updated = repo.update(id_analista, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Analista não encontrado.")
    return updated


@router.delete("/{id_analista}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_analista(id_analista: int):
    if not repo.delete(id_analista):
        raise HTTPException(status_code=404, detail="Analista não encontrado.")
