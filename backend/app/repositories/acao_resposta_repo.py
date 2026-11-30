from app.db import get_connection, get_cursor
from app.models.schemas import AcaoRespostaCreate, AcaoRespostaUpdate


class AcaoRespostaRepository:
    def _attach_equipes(self, cursor, acoes: list[dict]) -> list[dict]:
        for acao in acoes:
            cursor.execute(
                """
                SELECT e.id_equipe, e.nome
                FROM Equipe_Acao ea
                INNER JOIN Equipe e ON e.id_equipe = ea.id_equipe
                WHERE ea.id_acao = %s
                """,
                (acao["id_acao"],),
            )
            rows = cursor.fetchall()
            acao["equipes_ids"] = [r["id_equipe"] for r in rows]
            acao["equipes_nomes"] = [r["nome"] for r in rows]
        return acoes

    def list_all(self, id_incidente: int | None = None) -> list[dict]:
        sql = """
            SELECT
                ar.id_acao,
                ar.id_incidente,
                ar.id_analista,
                ar.tipo,
                ar.descricao,
                ar.data_hora,
                ar.resultado,
                an.nome AS nome_analista
            FROM Acao_Resposta ar
            INNER JOIN Analista an ON an.id_analista = ar.id_analista
        """
        params: tuple = ()
        if id_incidente is not None:
            sql += " WHERE ar.id_incidente = %s"
            params = (id_incidente,)
        sql += " ORDER BY ar.data_hora DESC, ar.id_acao DESC"
        with get_cursor() as (_, cursor):
            cursor.execute(sql, params)
            rows = cursor.fetchall()
            return self._attach_equipes(cursor, rows)

    def get_by_id(self, id_acao: int) -> dict | None:
        sql = """
            SELECT
                ar.id_acao,
                ar.id_incidente,
                ar.id_analista,
                ar.tipo,
                ar.descricao,
                ar.data_hora,
                ar.resultado,
                an.nome AS nome_analista
            FROM Acao_Resposta ar
            INNER JOIN Analista an ON an.id_analista = ar.id_analista
            WHERE ar.id_acao = %s
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_acao,))
            row = cursor.fetchone()
            if not row:
                return None
            return self._attach_equipes(cursor, [row])[0]

    def create(self, payload: AcaoRespostaCreate) -> dict:
        with get_connection(autocommit=False) as conn:
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                cursor.execute(
                    """
                    INSERT INTO Acao_Resposta (id_incidente, id_analista, tipo, descricao, resultado)
                    VALUES (%s, %s, %s, %s, %s)
                    """,
                    (
                        payload.id_incidente,
                        payload.id_analista,
                        payload.tipo,
                        payload.descricao,
                        payload.resultado,
                    ),
                )
                new_id = cursor.lastrowid
                if payload.equipes_ids:
                    unique_eq = list(dict.fromkeys(payload.equipes_ids))
                    cursor.executemany(
                        "INSERT INTO Equipe_Acao (id_acao, id_equipe) VALUES (%s, %s)",
                        [(new_id, eq_id) for eq_id in unique_eq],
                    )
                conn.commit()
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close()
        return self.get_by_id(new_id)

    def update(self, id_acao: int, payload: AcaoRespostaUpdate) -> dict | None:
        with get_connection(autocommit=False) as conn:
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                cursor.execute(
                    """
                    UPDATE Acao_Resposta
                    SET id_analista = %s, tipo = %s, descricao = %s, resultado = %s
                    WHERE id_acao = %s
                    """,
                    (
                        payload.id_analista,
                        payload.tipo,
                        payload.descricao,
                        payload.resultado,
                        id_acao,
                    ),
                )
                if cursor.rowcount == 0:
                    cursor.execute("SELECT 1 FROM Acao_Resposta WHERE id_acao = %s", (id_acao,))
                    if cursor.fetchone() is None:
                        conn.rollback()
                        return None

                cursor.execute("DELETE FROM Equipe_Acao WHERE id_acao = %s", (id_acao,))
                if payload.equipes_ids:
                    unique_eq = list(dict.fromkeys(payload.equipes_ids))
                    cursor.executemany(
                        "INSERT INTO Equipe_Acao (id_acao, id_equipe) VALUES (%s, %s)",
                        [(id_acao, eq_id) for eq_id in unique_eq],
                    )
                conn.commit()
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close()
        return self.get_by_id(id_acao)

    def delete(self, id_acao: int) -> bool:
        sql = "DELETE FROM Acao_Resposta WHERE id_acao = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_acao,))
            return cursor.rowcount > 0
