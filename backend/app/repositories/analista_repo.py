from app.db import get_cursor
from app.models.schemas import AnalistaCreate, AnalistaUpdate


class AnalistaRepository:
    # leituras pela view vw_analistas (sem senha_hash);
    # a senha e transformada em hash pelo proprio MySQL com SHA2(..., 256)

    def list_all(self) -> list[dict]:
        sql = "SELECT * FROM vw_analistas ORDER BY id_analista DESC"
        with get_cursor() as (_, cursor):
            cursor.execute(sql)
            return cursor.fetchall()

    def get_by_id(self, id_analista: int) -> dict | None:
        sql = "SELECT * FROM vw_analistas WHERE id_analista = %s"
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_analista,))
            return cursor.fetchone()

    def create(self, payload: AnalistaCreate) -> dict:
        sql = """
            INSERT INTO Analista (id_equipe, nome, email, senha_hash, cargo, nivel)
            VALUES (%s, %s, %s, SHA2(%s, 256), %s, %s)
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    payload.id_equipe,
                    payload.nome,
                    payload.email,
                    payload.senha,
                    payload.cargo,
                    payload.nivel,
                ),
            )
            new_id = cursor.lastrowid
        return self.get_by_id(new_id)

    def update(self, id_analista: int, payload: AnalistaUpdate) -> dict | None:
        if payload.senha:
            sql = """
                UPDATE Analista
                SET id_equipe = %s, nome = %s, email = %s, senha_hash = SHA2(%s, 256), cargo = %s, nivel = %s
                WHERE id_analista = %s
            """
            params = (
                payload.id_equipe,
                payload.nome,
                payload.email,
                payload.senha,
                payload.cargo,
                payload.nivel,
                id_analista,
            )
        else:
            sql = """
                UPDATE Analista
                SET id_equipe = %s, nome = %s, email = %s, cargo = %s, nivel = %s
                WHERE id_analista = %s
            """
            params = (
                payload.id_equipe,
                payload.nome,
                payload.email,
                payload.cargo,
                payload.nivel,
                id_analista,
            )

        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, params)
            if cursor.rowcount == 0 and self.get_by_id(id_analista) is None:
                return None
        return self.get_by_id(id_analista)

    def delete(self, id_analista: int) -> bool:
        sql = "DELETE FROM Analista WHERE id_analista = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_analista,))
            return cursor.rowcount > 0
