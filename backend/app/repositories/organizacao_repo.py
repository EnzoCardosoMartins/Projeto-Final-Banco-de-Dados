from app.db import get_cursor
from app.models.schemas import OrganizacaoCreate, OrganizacaoUpdate


class OrganizacaoRepository:
    def list_all(self) -> list[dict]:
        sql = """
            SELECT id_organizacao, cnpj, nome, email
            FROM Organizacao
            ORDER BY id_organizacao DESC
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql)
            return cursor.fetchall()

    def get_by_id(self, id_organizacao: int) -> dict | None:
        sql = """
            SELECT id_organizacao, cnpj, nome, email
            FROM Organizacao
            WHERE id_organizacao = %s
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_organizacao,))
            return cursor.fetchone()

    def create(self, payload: OrganizacaoCreate) -> dict:
        sql = """
            INSERT INTO Organizacao (cnpj, nome, email)
            VALUES (%s, %s, %s)
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (payload.cnpj, payload.nome, payload.email))
            new_id = cursor.lastrowid
        return self.get_by_id(new_id)

    def update(self, id_organizacao: int, payload: OrganizacaoUpdate) -> dict | None:
        sql = """
            UPDATE Organizacao
            SET cnpj = %s, nome = %s, email = %s
            WHERE id_organizacao = %s
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (payload.cnpj, payload.nome, payload.email, id_organizacao))
            if cursor.rowcount == 0:
                return None
        return self.get_by_id(id_organizacao)

    def delete(self, id_organizacao: int) -> bool:
        sql = "DELETE FROM Organizacao WHERE id_organizacao = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_organizacao,))
            return cursor.rowcount > 0
