from app.db import get_cursor
from app.models.schemas import EquipeCreate, EquipeUpdate


class EquipeRepository:
    def list_all(self) -> list[dict]:
        sql = """
            SELECT id_equipe, nome, especialidade, nivel
            FROM Equipe
            ORDER BY FIELD(nivel, 'N1 - Triagem', 'N2 - Resposta', 'N3 - CSIRT/Especialista'), id_equipe
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql)
            return cursor.fetchall()

    def get_by_id(self, id_equipe: int) -> dict | None:
        sql = """
            SELECT id_equipe, nome, especialidade, nivel
            FROM Equipe
            WHERE id_equipe = %s
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_equipe,))
            return cursor.fetchone()

    def create(self, payload: EquipeCreate) -> dict:
        sql = """
            INSERT INTO Equipe (nome, especialidade, nivel)
            VALUES (%s, %s, %s)
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (payload.nome, payload.especialidade, payload.nivel))
            new_id = cursor.lastrowid
        return self.get_by_id(new_id)

    def update(self, id_equipe: int, payload: EquipeUpdate) -> dict | None:
        sql = """
            UPDATE Equipe
            SET nome = %s, especialidade = %s, nivel = %s
            WHERE id_equipe = %s
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (payload.nome, payload.especialidade, payload.nivel, id_equipe))
            if cursor.rowcount == 0:
                return None
        return self.get_by_id(id_equipe)

    def delete(self, id_equipe: int) -> bool:
        sql = "DELETE FROM Equipe WHERE id_equipe = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_equipe,))
            return cursor.rowcount > 0
