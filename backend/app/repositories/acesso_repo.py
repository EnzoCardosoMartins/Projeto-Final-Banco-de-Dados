from app.db import get_cursor
from app.models.schemas import AcessoCreate


class AcessoRepository:
    def list_all(self) -> list[dict]:
        sql = """
            SELECT
                ac.id_acesso,
                ac.id_organizacao,
                ac.sistema,
                ac.usuario,
                ac.ip,
                ac.data_hora,
                ac.tipo,
                ac.resultado,
                o.nome AS nome_organizacao
            FROM Acesso ac
            INNER JOIN Organizacao o ON o.id_organizacao = ac.id_organizacao
            ORDER BY ac.data_hora DESC
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql)
            return cursor.fetchall()

    def get_by_id(self, id_acesso: int) -> dict | None:
        sql = """
            SELECT
                ac.id_acesso,
                ac.id_organizacao,
                ac.sistema,
                ac.usuario,
                ac.ip,
                ac.data_hora,
                ac.tipo,
                ac.resultado,
                o.nome AS nome_organizacao
            FROM Acesso ac
            INNER JOIN Organizacao o ON o.id_organizacao = ac.id_organizacao
            WHERE ac.id_acesso = %s
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_acesso,))
            return cursor.fetchone()

    def create(self, payload: AcessoCreate) -> dict:
        sql = """
            INSERT INTO Acesso (id_organizacao, sistema, usuario, ip, data_hora, tipo, resultado)
            VALUES (%s, %s, %s, %s, COALESCE(%s, NOW()), %s, %s)
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    payload.id_organizacao,
                    payload.sistema,
                    payload.usuario,
                    payload.ip,
                    payload.data_hora,
                    payload.tipo,
                    payload.resultado,
                ),
            )
            new_id = cursor.lastrowid
        return self.get_by_id(new_id)
