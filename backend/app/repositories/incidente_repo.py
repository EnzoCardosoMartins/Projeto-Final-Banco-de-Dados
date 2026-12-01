from app.db import get_connection, get_cursor
from app.models.schemas import IncidenteCreate, IncidenteUpdate
from app.repositories.acao_resposta_repo import formatar_acao


class IncidenteRepository:
    # leituras pelas views vw_incidentes, vw_incidente_ativos, vw_acoes_resposta,
    # vw_evidencias e vw_historico_incidentes

    def list_all(self, status: str | None = None, severidade: str | None = None) -> list[dict]:
        sql = "SELECT * FROM vw_incidentes"
        conditions = []
        params = []
        if status:
            conditions.append("status = %s")
            params.append(status)
        if severidade:
            conditions.append("severidade = %s")
            params.append(severidade)
        if conditions:
            sql += " WHERE " + " AND ".join(conditions)
        sql += " ORDER BY data_abertura DESC, id_incidente DESC"
        with get_cursor() as (_, cursor):
            cursor.execute(sql, tuple(params))
            return cursor.fetchall()

    def get_by_id(self, id_incidente: int) -> dict | None:
        sql = "SELECT * FROM vw_incidentes WHERE id_incidente = %s"
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_incidente,))
            return cursor.fetchone()

    def get_detalhes(self, id_incidente: int) -> dict | None:
        incidente = self.get_by_id(id_incidente)
        if not incidente:
            return None

        with get_cursor() as (_, cursor):
            cursor.execute(
                """
                SELECT id_ativo, id_organizacao, nome, tipo, ip, criticidade, status, nome_organizacao
                FROM vw_incidente_ativos
                WHERE id_incidente = %s
                ORDER BY nome
                """,
                (id_incidente,),
            )
            incidente["ativos"] = cursor.fetchall()

            cursor.execute(
                """
                SELECT * FROM vw_acoes_resposta
                WHERE id_incidente = %s
                ORDER BY data_hora DESC, id_acao DESC
                """,
                (id_incidente,),
            )
            incidente["acoes"] = [formatar_acao(a) for a in cursor.fetchall()]

            cursor.execute(
                """
                SELECT id_evidencia, id_incidente, id_analista, descricao, nome_arquivo,
                       tipo_mime, hash_arquivo, tamanho_bytes, data_coleta, nome_analista
                FROM vw_evidencias
                WHERE id_incidente = %s
                ORDER BY data_coleta DESC, id_evidencia DESC
                """,
                (id_incidente,),
            )
            incidente["evidencias"] = cursor.fetchall()

            cursor.execute(
                """
                SELECT * FROM vw_historico_incidentes
                WHERE id_incidente = %s
                ORDER BY data_registro DESC, id_historico DESC
                """,
                (id_incidente,),
            )
            incidente["historico"] = cursor.fetchall()

        return incidente

    def create(self, payload: IncidenteCreate) -> dict:
        with get_connection(autocommit=False) as conn:
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()
                cursor.execute(
                    """
                    INSERT INTO Incidente (
                        id_organizacao, id_alerta, id_equipe_responsavel,
                        titulo, descricao, status, severidade
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    """,
                    (
                        payload.id_organizacao,
                        payload.id_alerta,
                        payload.id_equipe_responsavel,
                        payload.titulo,
                        payload.descricao,
                        payload.status,
                        payload.severidade,
                    ),
                )
                new_id = cursor.lastrowid
                if payload.id_ativos:
                    unique_ativos = list(dict.fromkeys(payload.id_ativos))
                    cursor.executemany(
                        "INSERT INTO Incidente_Ativo (id_incidente, id_ativo) VALUES (%s, %s)",
                        [(new_id, id_ativo) for id_ativo in unique_ativos],
                    )
                conn.commit()
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close()
        return self.get_by_id(new_id)

    def update(self, id_incidente: int, payload: IncidenteUpdate) -> dict | None:
        sql = """
            UPDATE Incidente
            SET id_organizacao = %s,
                id_alerta = %s,
                id_equipe_responsavel = %s,
                titulo = %s,
                descricao = %s,
                status = %s,
                severidade = %s,
                licoes_aprendidas = %s
            WHERE id_incidente = %s
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    payload.id_organizacao,
                    payload.id_alerta,
                    payload.id_equipe_responsavel,
                    payload.titulo,
                    payload.descricao,
                    payload.status,
                    payload.severidade,
                    payload.licoes_aprendidas,
                    id_incidente,
                ),
            )
            if cursor.rowcount == 0 and self.get_by_id(id_incidente) is None:
                return None
        return self.get_by_id(id_incidente)

    def delete(self, id_incidente: int) -> bool:
        sql = "DELETE FROM Incidente WHERE id_incidente = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_incidente,))
            return cursor.rowcount > 0

    def link_ativo(self, id_incidente: int, id_ativo: int) -> None:
        sql = "INSERT IGNORE INTO Incidente_Ativo (id_incidente, id_ativo) VALUES (%s, %s)"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_incidente, id_ativo))

    def unlink_ativo(self, id_incidente: int, id_ativo: int) -> bool:
        sql = "DELETE FROM Incidente_Ativo WHERE id_incidente = %s AND id_ativo = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_incidente, id_ativo))
            return cursor.rowcount > 0

    def encerrar_via_procedure(
        self, id_incidente: int, id_analista: int, licoes_aprendidas: str
    ) -> dict:
        # sp_encerrar_incidente gerencia sua propria transacao (START TRANSACTION ... COMMIT)
        with get_connection(autocommit=True) as conn:
            cursor = conn.cursor()
            try:
                cursor.callproc(
                    "sp_encerrar_incidente",
                    [id_incidente, id_analista, licoes_aprendidas],
                )
            finally:
                cursor.close()
        return self.get_detalhes(id_incidente)
