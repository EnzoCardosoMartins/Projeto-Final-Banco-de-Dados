from fastapi import APIRouter, HTTPException, status
from app.models.schemas import OrganizacaoCreate, OrganizacaoOut, OrganizacaoUpdate
from app.repositories.organizacao_repo import OrganizacaoRepository

router = APIRouter(prefix="/api/organizacoes", tags=["Organizações"])
repo = OrganizacaoRepository()


@router.get("", response_model=list[OrganizacaoOut])
def listar_organizacoes():
    return repo.list_all()


@router.get("/{id_organizacao}", response_model=OrganizacaoOut)
def obter_organizacao(id_organizacao: int):
    row = repo.get_by_id(id_organizacao)
    if not row:
        raise HTTPException(status_code=404, detail="Organização não encontrada.")
    return row


@router.post("", response_model=OrganizacaoOut, status_code=status.HTTP_201_CREATED)
def criar_organizacao(payload: OrganizacaoCreate):
    return repo.create(payload)


@router.put("/{id_organizacao}", response_model=OrganizacaoOut)
def atualizar_organizacao(id_organizacao: int, payload: OrganizacaoUpdate):
    updated = repo.update(id_organizacao, payload)
    if not updated:
        raise HTTPException(status_code=404, detail="Organização não encontrada.")
    return updated


@router.delete("/{id_organizacao}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_organizacao(id_organizacao: int):
    if not repo.delete(id_organizacao):
        raise HTTPException(status_code=404, detail="Organização não encontrada.")
