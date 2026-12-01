import hashlib
from app.db import get_cursor


class EvidenciaRepository:
    # leituras pela view vw_evidencias

    def get_metadata_by_id(self, id_evidencia: int) -> dict | None:
        sql = """
            SELECT id_evidencia, id_incidente, id_analista, descricao, nome_arquivo,
                   tipo_mime, hash_arquivo, tamanho_bytes, data_coleta,
                   nome_analista, titulo_incidente
            FROM vw_evidencias
            WHERE id_evidencia = %s
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_evidencia,))
            return cursor.fetchone()

    def get_binary_by_id(self, id_evidencia: int) -> dict | None:
        sql = """
            SELECT id_evidencia, nome_arquivo, tipo_mime, hash_arquivo, arquivo_binario
            FROM vw_evidencias
            WHERE id_evidencia = %s
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_evidencia,))
            return cursor.fetchone()

    def create(
        self,
        id_incidente: int,
        id_analista: int,
        descricao: str | None,
        nome_arquivo: str,
        tipo_mime: str,
        conteudo: bytes,
    ) -> dict:
        descricao_limpa = descricao.strip() or None if isinstance(descricao, str) else None
        hash_arquivo = hashlib.sha256(conteudo).hexdigest()
        sql = """
            INSERT INTO Evidencia (
                id_incidente, id_analista, descricao, nome_arquivo,
                tipo_mime, hash_arquivo, arquivo_binario
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    id_incidente,
                    id_analista,
                    descricao_limpa,
                    nome_arquivo,
                    tipo_mime,
                    hash_arquivo,
                    conteudo,
                ),
            )
            new_id = cursor.lastrowid
        return self.get_metadata_by_id(new_id)

    def delete(self, id_evidencia: int) -> bool:
        sql = "DELETE FROM Evidencia WHERE id_evidencia = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_evidencia,))
            return cursor.rowcount > 0
