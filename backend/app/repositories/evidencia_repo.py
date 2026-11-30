import hashlib
from app.db import get_cursor


class EvidenciaRepository:
    def list_all(self, id_incidente: int | None = None) -> list[dict]:
        sql = """
            SELECT
                ev.id_evidencia,
                ev.id_incidente,
                ev.id_analista,
                ev.descricao,
                ev.nome_arquivo,
                ev.tipo_mime,
                ev.hash_arquivo,
                OCTET_LENGTH(ev.arquivo_binario) AS tamanho_bytes,
                ev.data_coleta,
                an.nome AS nome_analista,
                i.titulo AS titulo_incidente
            FROM Evidencia ev
            INNER JOIN Analista an ON an.id_analista = ev.id_analista
            INNER JOIN Incidente i ON i.id_incidente = ev.id_incidente
        """
        params: tuple = ()
        if id_incidente is not None:
            sql += " WHERE ev.id_incidente = %s"
            params = (id_incidente,)
        sql += " ORDER BY ev.data_coleta DESC, ev.id_evidencia DESC"
        with get_cursor() as (_, cursor):
            cursor.execute(sql, params)
            return cursor.fetchall()

    def get_metadata_by_id(self, id_evidencia: int) -> dict | None:
        sql = """
            SELECT
                ev.id_evidencia,
                ev.id_incidente,
                ev.id_analista,
                ev.descricao,
                ev.nome_arquivo,
                ev.tipo_mime,
                ev.hash_arquivo,
                OCTET_LENGTH(ev.arquivo_binario) AS tamanho_bytes,
                ev.data_coleta,
                an.nome AS nome_analista,
                i.titulo AS titulo_incidente
            FROM Evidencia ev
            INNER JOIN Analista an ON an.id_analista = ev.id_analista
            INNER JOIN Incidente i ON i.id_incidente = ev.id_incidente
            WHERE ev.id_evidencia = %s
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_evidencia,))
            return cursor.fetchone()

    def get_binary_by_id(self, id_evidencia: int) -> dict | None:
        sql = """
            SELECT id_evidencia, nome_arquivo, tipo_mime, hash_arquivo, arquivo_binario
            FROM Evidencia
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
        hash_sha256 = hashlib.sha256(conteudo).hexdigest()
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
                    descricao,
                    nome_arquivo,
                    tipo_mime,
                    hash_sha256,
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
