from app.db import get_cursor
from app.models.schemas import (
    AtivoCreate,
    AtivoUpdate,
    AtivoVulnerabilidadeLink,
    AtivoVulnerabilidadeUpdate,
)


class AtivoRepository:
    def list_all(self, id_organizacao: int | None = None) -> list[dict]:
        base_sql = """
            SELECT
                a.id_ativo,
                a.id_organizacao,
                a.nome,
                a.tipo,
                a.ip,
                a.criticidade,
                a.status,
                o.nome AS nome_organizacao,
                COUNT(av.id_vulnerabilidade) AS total_vulnerabilidades
            FROM Ativo a
            INNER JOIN Organizacao o ON o.id_organizacao = a.id_organizacao
            LEFT JOIN Ativo_Vulnerabilidade av ON av.id_ativo = a.id_ativo
        """
        params: tuple = ()
        if id_organizacao is not None:
            base_sql += " WHERE a.id_organizacao = %s"
            params = (id_organizacao,)
        base_sql += """
            GROUP BY a.id_ativo, a.id_organizacao, a.nome, a.tipo, a.ip, a.criticidade, a.status, o.nome
            ORDER BY a.id_ativo DESC
        """
        with get_cursor() as (_, cursor):
            cursor.execute(base_sql, params)
            return cursor.fetchall()

    def get_by_id(self, id_ativo: int) -> dict | None:
        sql = """
            SELECT
                a.id_ativo,
                a.id_organizacao,
                a.nome,
                a.tipo,
                a.ip,
                a.criticidade,
                a.status,
                o.nome AS nome_organizacao,
                COUNT(av.id_vulnerabilidade) AS total_vulnerabilidades
            FROM Ativo a
            INNER JOIN Organizacao o ON o.id_organizacao = a.id_organizacao
            LEFT JOIN Ativo_Vulnerabilidade av ON av.id_ativo = a.id_ativo
            WHERE a.id_ativo = %s
            GROUP BY a.id_ativo, a.id_organizacao, a.nome, a.tipo, a.ip, a.criticidade, a.status, o.nome
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_ativo,))
            return cursor.fetchone()

    def create(self, payload: AtivoCreate) -> dict:
        sql = """
            INSERT INTO Ativo (id_organizacao, nome, tipo, ip, criticidade, status)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    payload.id_organizacao,
                    payload.nome,
                    payload.tipo,
                    payload.ip,
                    payload.criticidade,
                    payload.status,
                ),
            )
            new_id = cursor.lastrowid
        return self.get_by_id(new_id)

    def update(self, id_ativo: int, payload: AtivoUpdate) -> dict | None:
        sql = """
            UPDATE Ativo
            SET id_organizacao = %s, nome = %s, tipo = %s, ip = %s, criticidade = %s, status = %s
            WHERE id_ativo = %s
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    payload.id_organizacao,
                    payload.nome,
                    payload.tipo,
                    payload.ip,
                    payload.criticidade,
                    payload.status,
                    id_ativo,
                ),
            )
            if cursor.rowcount == 0 and self.get_by_id(id_ativo) is None:
                return None
        return self.get_by_id(id_ativo)

    def delete(self, id_ativo: int) -> bool:
        sql = "DELETE FROM Ativo WHERE id_ativo = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_ativo,))
            return cursor.rowcount > 0

    def list_vulnerabilidades(self, id_ativo: int) -> list[dict]:
        sql = """
            SELECT
                av.id_ativo,
                av.id_vulnerabilidade,
                v.codigo_cve,
                v.descricao,
                v.severidade,
                v.cvss,
                av.data_deteccao,
                av.status_correcao
            FROM Ativo_Vulnerabilidade av
            INNER JOIN Vulnerabilidade v ON v.id_vulnerabilidade = av.id_vulnerabilidade
            WHERE av.id_ativo = %s
            ORDER BY FIELD(v.severidade, 'Crítica', 'Alta', 'Média', 'Baixa'), av.data_deteccao DESC
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_ativo,))
            return cursor.fetchall()

    def link_vulnerabilidade(self, id_ativo: int, payload: AtivoVulnerabilidadeLink) -> list[dict]:
        sql = """
            INSERT INTO Ativo_Vulnerabilidade (id_ativo, id_vulnerabilidade, data_deteccao, status_correcao)
            VALUES (%s, %s, COALESCE(%s, CURDATE()), %s)
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    id_ativo,
                    payload.id_vulnerabilidade,
                    payload.data_deteccao,
                    payload.status_correcao,
                ),
            )
        return self.list_vulnerabilidades(id_ativo)

    def update_vulnerabilidade(
        self, id_ativo: int, id_vulnerabilidade: int, payload: AtivoVulnerabilidadeUpdate
    ) -> list[dict] | None:
        sql = """
            UPDATE Ativo_Vulnerabilidade
            SET data_deteccao = COALESCE(%s, data_deteccao), status_correcao = %s
            WHERE id_ativo = %s AND id_vulnerabilidade = %s
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (payload.data_deteccao, payload.status_correcao, id_ativo, id_vulnerabilidade),
            )
            if cursor.rowcount == 0:
                return None
        return self.list_vulnerabilidades(id_ativo)

    def unlink_vulnerabilidade(self, id_ativo: int, id_vulnerabilidade: int) -> bool:
        sql = """
            DELETE FROM Ativo_Vulnerabilidade
            WHERE id_ativo = %s AND id_vulnerabilidade = %s
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_ativo, id_vulnerabilidade))
            return cursor.rowcount > 0
