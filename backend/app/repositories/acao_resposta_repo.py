from app.db import get_connection, get_cursor
from app.models.schemas import AcaoRespostaCreate


def formatar_acao(acao: dict) -> dict:
    # a view vw_acoes_resposta agrega as equipes da acao em texto (GROUP_CONCAT)
    ids = acao.get("equipes_ids")
    nomes = acao.get("equipes_nomes")
    acao["equipes_ids"] = [int(x) for x in ids.split(",")] if ids else []
    acao["equipes_nomes"] = nomes.split("||") if nomes else []
    return acao


class AcaoRespostaRepository:
    # leitura pela view vw_acoes_resposta

    def get_by_id(self, id_acao: int) -> dict | None:
        sql = "SELECT * FROM vw_acoes_resposta WHERE id_acao = %s"
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_acao,))
            row = cursor.fetchone()
        return formatar_acao(row) if row else None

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

    def delete(self, id_acao: int) -> bool:
        sql = "DELETE FROM Acao_Resposta WHERE id_acao = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_acao,))
            return cursor.rowcount > 0
