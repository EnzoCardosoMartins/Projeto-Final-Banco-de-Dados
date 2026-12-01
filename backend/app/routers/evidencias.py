from fastapi import APIRouter, File, Form, HTTPException, Query, Response, UploadFile, status
from app.models.schemas import EvidenciaOut
from app.repositories.evidencia_repo import EvidenciaRepository

router = APIRouter(prefix="/api/evidencias", tags=["Evidências"])
repo = EvidenciaRepository()


@router.post("", response_model=EvidenciaOut, status_code=status.HTTP_201_CREATED)
async def enviar_evidencia(
    id_incidente: int = Form(...),
    id_analista: int = Form(...),
    descricao: str | None = Form(None),
    arquivo: UploadFile = File(...),
):
    conteudo = await arquivo.read()
    if not conteudo:
        raise HTTPException(status_code=400, detail="O arquivo enviado está vazio.")
    if len(conteudo) > 25 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Arquivo excede o limite de 25 MB.")

    nome_arquivo = (arquivo.filename or "").strip() or "evidencia.bin"
    tipo_mime = arquivo.content_type or "application/octet-stream"
    descricao_limpa = descricao.strip() or None if descricao is not None else None

    return repo.create(
        id_incidente=id_incidente,
        id_analista=id_analista,
        descricao=descricao_limpa,
        nome_arquivo=nome_arquivo,
        tipo_mime=tipo_mime,
        conteudo=conteudo,
    )


@router.get("/{id_evidencia}/download")
def baixar_evidencia(id_evidencia: int, download: bool = Query(False)):
    row = repo.get_binary_by_id(id_evidencia)
    if not row:
        raise HTTPException(status_code=404, detail="Evidência não encontrada.")

    disposition = "attachment" if download else "inline"
    safe_name = row["nome_arquivo"].replace('"', "")
    return Response(
        content=bytes(row["arquivo_binario"]),
        media_type=row["tipo_mime"],
        headers={
            "Content-Disposition": f'{disposition}; filename="{safe_name}"',
            "X-Evidence-SHA256": row["hash_arquivo"],
        },
    )


@router.delete("/{id_evidencia}", status_code=status.HTTP_204_NO_CONTENT)
def excluir_evidencia(id_evidencia: int):
    if not repo.delete(id_evidencia):
        raise HTTPException(status_code=404, detail="Evidência não encontrada.")
