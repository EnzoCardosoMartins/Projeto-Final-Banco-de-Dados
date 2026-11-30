from fastapi import APIRouter, status
from app.models.schemas import AcessoCreate, AcessoOut
from app.repositories.acesso_repo import AcessoRepository

router = APIRouter(prefix="/api/acessos", tags=["Acessos"])
repo = AcessoRepository()


@router.get("", response_model=list[AcessoOut])
def listar_acessos():
    return repo.list_all()


@router.post("", response_model=AcessoOut, status_code=status.HTTP_201_CREATED)
def criar_acesso(payload: AcessoCreate):
    return repo.create(payload)
