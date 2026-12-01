from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from mysql.connector import Error as MySQLError

from app.routers import (
    acessos,
    acoes_resposta,
    alertas,
    analistas,
    ativos,
    dashboard,
    equipes,
    evidencias,
    incidentes,
    organizacoes,
    vulnerabilidades,
)

app = FastAPI(
    title="Sistema de Gestão de Incidentes de Segurança - SOC",
    description="API REST com camada DAO/Repository em SQL parametrizado para gestão de incidentes SOC (UnB - Banco de Dados).",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(MySQLError)
async def mysql_exception_handler(_request: Request, exc: MySQLError):
    errno = getattr(exc, "errno", None)
    if errno == 1062:
        return JSONResponse(
            status_code=409,
            content={"detail": "Registro duplicado: já existe um cadastro com esse identificador único."},
        )
    if errno == 1451:
        return JSONResponse(
            status_code=409,
            content={
                "detail": "Não é possível excluir este registro porque existem outros itens vinculados a ele."
            },
        )
    if errno == 1452:
        return JSONResponse(
            status_code=400,
            content={"detail": "Referência inválida: o registro relacionado informado não existe."},
        )
    if errno == 1644:
        return JSONResponse(status_code=400, content={"detail": exc.msg or "Regra de negócio violada."})
    if errno == 3819:
        return JSONResponse(
            status_code=400,
            content={"detail": f"Dado inválido: restrição do banco violada ({exc.msg})."},
        )

    return JSONResponse(
        status_code=500,
        content={"detail": f"Erro ao acessar o banco de dados MySQL: {exc.msg or str(exc)}"},
    )


@app.get("/api/health", tags=["Sistema"])
def healthcheck():
    return {"status": "ok", "servico": "SOC Incident Management API"}


app.include_router(dashboard.router)
app.include_router(organizacoes.router)
app.include_router(equipes.router)
app.include_router(analistas.router)
app.include_router(ativos.router)
app.include_router(vulnerabilidades.router)
app.include_router(acessos.router)
app.include_router(alertas.router)
app.include_router(incidentes.router)
app.include_router(acoes_resposta.router)
app.include_router(evidencias.router)
