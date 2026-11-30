from fastapi import APIRouter, HTTPException, status
from app.models.schemas import EquipeCreate, EquipeOut, EquipeUpdate
from app.repositories.equipe_repo import EquipeRepository

router = APIRouter(prefix="/api/equipes", tags=["Equipes"])
repo = EquipeRepository()


@router.get("", response_model=list[EquipeOut])
def listar_equipes():
    return repo.list_all()


@router.get("/{id_equipe}", response_model=EquipeOut)
def obter_equipe(id_equipe: int):
    row = repo.get_by_id(id_equipe)
    if not row:
        raise HTTPException(status_code=404, detail="Equipe não encontrada.")
    return row


@router.post("", response_model=EquipeOut, status_code=status.HTTP_201_CREATED)
def criar_equipe(payload: EquipeCreate):
    return repo.create(payload)


@router.put("/{id_equipe}", response_model=EquipeOut)
def atualizar_equipe(id_equipe: int, payload: EquipeUpdate):
    updated = repo.update(id_equipe, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Equipe não encontrada.")
    return updated


@router.delete("/{id_equipe}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_equipe(id_equipe: int):
    if not repo.delete(id_equipe):
        raise HTTPException(status_code=404, detail="Equipe não encontrada.")
