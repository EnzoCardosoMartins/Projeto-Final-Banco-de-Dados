from app.db import get_cursor
from app.models.schemas import VulnerabilidadeCreate, VulnerabilidadeUpdate


class VulnerabilidadeRepository:
    def list_all(self) -> list[dict]:
        sql = """
            SELECT id_vulnerabilidade, codigo_cve, descricao, severidade, cvss, data_publicacao
            FROM Vulnerabilidade
            ORDER BY FIELD(severidade, 'Crítica', 'Alta', 'Média', 'Baixa'), cvss DESC
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql)
            return cursor.fetchall()

    def get_by_id(self, id_vulnerabilidade: int) -> dict | None:
        sql = """
            SELECT id_vulnerabilidade, codigo_cve, descricao, severidade, cvss, data_publicacao
            FROM Vulnerabilidade
            WHERE id_vulnerabilidade = %s
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_vulnerabilidade,))
            return cursor.fetchone()

    def create(self, payload: VulnerabilidadeCreate) -> dict:
        sql = """
            INSERT INTO Vulnerabilidade (codigo_cve, descricao, severidade, cvss, data_publicacao)
            VALUES (%s, %s, %s, %s, %s)
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    payload.codigo_cve,
                    payload.descricao,
                    payload.severidade,
                    payload.cvss,
                    payload.data_publicacao,
                ),
            )
            new_id = cursor.lastrowid
        return self.get_by_id(new_id)

    def update(self, id_vulnerabilidade: int, payload: VulnerabilidadeUpdate) -> dict | None:
        sql = """
            UPDATE Vulnerabilidade
            SET codigo_cve = %s, descricao = %s, severidade = %s, cvss = %s, data_publicacao = %s
            WHERE id_vulnerabilidade = %s
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    payload.codigo_cve,
                    payload.descricao,
                    payload.severidade,
                    payload.cvss,
                    payload.data_publicacao,
                    id_vulnerabilidade,
                ),
            )
            if cursor.rowcount == 0 and self.get_by_id(id_vulnerabilidade) is None:
                return None
        return self.get_by_id(id_vulnerabilidade)

    def delete(self, id_vulnerabilidade: int) -> bool:
        sql = "DELETE FROM Vulnerabilidade WHERE id_vulnerabilidade = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_vulnerabilidade,))
            return cursor.rowcount > 0
