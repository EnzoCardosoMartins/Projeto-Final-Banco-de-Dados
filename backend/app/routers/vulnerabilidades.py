from fastapi import APIRouter, HTTPException, status
from app.models.schemas import VulnerabilidadeCreate, VulnerabilidadeOut, VulnerabilidadeUpdate
from app.repositories.vulnerabilidade_repo import VulnerabilidadeRepository

router = APIRouter(prefix="/api/vulnerabilidades", tags=["Vulnerabilidades"])
repo = VulnerabilidadeRepository()


@router.get("", response_model=list[VulnerabilidadeOut])
def listar_vulnerabilidades():
    return repo.list_all()


@router.get("/{id_vulnerabilidade}", response_model=VulnerabilidadeOut)
def obter_vulnerabilidade(id_vulnerabilidade: int):
    row = repo.get_by_id(id_vulnerabilidade)
    if not row:
        raise HTTPException(status_code=404, detail="Vulnerabilidade não encontrada.")
    return row


@router.post("", response_model=VulnerabilidadeOut, status_code=status.HTTP_201_CREATED)
def criar_vulnerabilidade(payload: VulnerabilidadeCreate):
    return repo.create(payload)


@router.put("/{id_vulnerabilidade}", response_model=VulnerabilidadeOut)
def atualizar_vulnerabilidade(id_vulnerabilidade: int, payload: VulnerabilidadeUpdate):
    updated = repo.update(id_vulnerabilidade, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Vulnerabilidade não encontrada.")
    return updated


@router.delete("/{id_vulnerabilidade}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_vulnerabilidade(id_vulnerabilidade: int):
    if not repo.delete(id_vulnerabilidade):
        raise HTTPException(status_code=404, detail="Vulnerabilidade não encontrada.")
