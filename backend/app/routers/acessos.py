from fastapi import APIRouter
from app.models.schemas import AcessoOut
from app.repositories.acesso_repo import AcessoRepository

router = APIRouter(prefix="/api/acessos", tags=["Acessos"])
repo = AcessoRepository()


@router.get("", response_model=list[AcessoOut])
def listar_acessos():
    return repo.list_all()
