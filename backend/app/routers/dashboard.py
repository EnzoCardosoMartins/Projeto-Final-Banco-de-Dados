from fastapi import APIRouter
from app.models.schemas import IncidenteCriticoViewOut
from app.repositories.dashboard_repo import DashboardRepository

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])
repo = DashboardRepository()


@router.get("/criticos", response_model=list[IncidenteCriticoViewOut])
def listar_incidentes_criticos():
    return repo.listar_incidentes_criticos_abertos()


@router.get("/resumo")
def obter_resumo_dashboard():
    return repo.obter_resumo_kpis()
