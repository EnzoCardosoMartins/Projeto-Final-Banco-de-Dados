import bcrypt
from app.db import get_cursor
from app.models.schemas import AnalistaCreate, AnalistaUpdate


class AnalistaRepository:
    def _hash_password(self, senha: str) -> str:
        return bcrypt.hashpw(senha.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

    def list_all(self) -> list[dict]:
        sql = """
            SELECT
                a.id_analista,
                a.id_equipe,
                a.nome,
                a.email,
                a.cargo,
                a.nivel,
                e.nome AS nome_equipe,
                e.nivel AS nivel_equipe
            FROM Analista a
            INNER JOIN Equipe e ON e.id_equipe = a.id_equipe
            ORDER BY a.id_analista DESC
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql)
            return cursor.fetchall()

    def get_by_id(self, id_analista: int) -> dict | None:
        sql = """
            SELECT
                a.id_analista,
                a.id_equipe,
                a.nome,
                a.email,
                a.cargo,
                a.nivel,
                e.nome AS nome_equipe,
                e.nivel AS nivel_equipe
            FROM Analista a
            INNER JOIN Equipe e ON e.id_equipe = a.id_equipe
            WHERE a.id_analista = %s
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_analista,))
            return cursor.fetchone()

    def create(self, payload: AnalistaCreate) -> dict:
        senha_hash = self._hash_password(payload.senha)
        sql = """
            INSERT INTO Analista (id_equipe, nome, email, senha_hash, cargo, nivel)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    payload.id_equipe,
                    payload.nome,
                    payload.email,
                    senha_hash,
                    payload.cargo,
                    payload.nivel,
                ),
            )
            new_id = cursor.lastrowid
        return self.get_by_id(new_id)

    def update(self, id_analista: int, payload: AnalistaUpdate) -> dict | None:
        if payload.senha:
            senha_hash = self._hash_password(payload.senha)
            sql = """
                UPDATE Analista
                SET id_equipe = %s, nome = %s, email = %s, senha_hash = %s, cargo = %s, nivel = %s
                WHERE id_analista = %s
            """
            params = (
                payload.id_equipe,
                payload.nome,
                payload.email,
                senha_hash,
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
