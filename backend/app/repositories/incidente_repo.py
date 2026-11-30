from app.db import get_connection, get_cursor
from app.models.schemas import IncidenteCreate, IncidenteUpdate


class IncidenteRepository:
    def list_all(self, status: str | None = None, severidade: str | None = None) -> list[dict]:
        sql = """
            SELECT
                i.id_incidente,
                i.id_organizacao,
                i.id_alerta,
                i.id_equipe_responsavel,
                i.titulo,
                i.descricao,
                i.status,
                i.severidade,
                i.data_abertura,
                i.data_encerramento,
                i.licoes_aprendidas,
                o.nome AS nome_organizacao,
                e.nome AS nome_equipe,
                e.nivel AS nivel_equipe,
                COUNT(DISTINCT ia.id_ativo) AS total_ativos,
                COUNT(DISTINCT ev.id_evidencia) AS total_evidencias
            FROM Incidente i
            INNER JOIN Organizacao o ON o.id_organizacao = i.id_organizacao
            INNER JOIN Equipe e ON e.id_equipe = i.id_equipe_responsavel
            LEFT JOIN Incidente_Ativo ia ON ia.id_incidente = i.id_incidente
            LEFT JOIN Evidencia ev ON ev.id_incidente = i.id_incidente
        """
        conditions = []
        params = []
        if status:
            conditions.append("i.status = %s")
            params.append(status)
        if severidade:
            conditions.append("i.severidade = %s")
            params.append(severidade)
        if conditions:
            sql += " WHERE " + " AND ".join(conditions)

        sql += """
            GROUP BY
                i.id_incidente, i.id_organizacao, i.id_alerta, i.id_equipe_responsavel,
                i.titulo, i.descricao, i.status, i.severidade, i.data_abertura,
                i.data_encerramento, i.licoes_aprendidas, o.nome, e.nome, e.nivel
            ORDER BY i.data_abertura DESC, i.id_incidente DESC
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, tuple(params))
            return cursor.fetchall()

    def get_by_id(self, id_incidente: int) -> dict | None:
        sql = """
            SELECT
                i.id_incidente,
                i.id_organizacao,
                i.id_alerta,
                i.id_equipe_responsavel,
                i.titulo,
                i.descricao,
                i.status,
                i.severidade,
                i.data_abertura,
                i.data_encerramento,
                i.licoes_aprendidas,
                o.nome AS nome_organizacao,
                e.nome AS nome_equipe,
                e.nivel AS nivel_equipe,
                COUNT(DISTINCT ia.id_ativo) AS total_ativos,
                COUNT(DISTINCT ev.id_evidencia) AS total_evidencias
            FROM Incidente i
            INNER JOIN Organizacao o ON o.id_organizacao = i.id_organizacao
            INNER JOIN Equipe e ON e.id_equipe = i.id_equipe_responsavel
            LEFT JOIN Incidente_Ativo ia ON ia.id_incidente = i.id_incidente
            LEFT JOIN Evidencia ev ON ev.id_incidente = i.id_incidente
            WHERE i.id_incidente = %s
            GROUP BY
                i.id_incidente, i.id_organizacao, i.id_alerta, i.id_equipe_responsavel,
                i.titulo, i.descricao, i.status, i.severidade, i.data_abertura,
                i.data_encerramento, i.licoes_aprendidas, o.nome, e.nome, e.nivel
        """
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
                SELECT
                    a.id_ativo,
                    a.id_organizacao,
                    a.nome,
                    a.tipo,
                    a.ip,
                    a.criticidade,
                    a.status,
                    o.nome AS nome_organizacao
                FROM Incidente_Ativo ia
                INNER JOIN Ativo a ON a.id_ativo = ia.id_ativo
                INNER JOIN Organizacao o ON o.id_organizacao = a.id_organizacao
                WHERE ia.id_incidente = %s
                ORDER BY a.nome
                """,
                (id_incidente,),
            )
            incidente["ativos"] = cursor.fetchall()

            cursor.execute(
                """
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
                WHERE ar.id_incidente = %s
                ORDER BY ar.data_hora DESC, ar.id_acao DESC
                """,
                (id_incidente,),
            )
            acoes = cursor.fetchall()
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
                eqs = cursor.fetchall()
                acao["equipes_ids"] = [row["id_equipe"] for row in eqs]
                acao["equipes_nomes"] = [row["nome"] for row in eqs]
            incidente["acoes"] = acoes

            cursor.execute(
                """
                SELECT
                    ev.id_evidencia,
                    ev.id_incidente,
                    ev.id_analista,
                    ev.descricao,
                    ev.nome_arquivo,
                    ev.tipo_mime,
                    ev.hash_arquivo,
                    OCTET_LENGTH(ev.arquivo_binario) AS tamanho_bytes,
                    ev.data_coleta,
                    an.nome AS nome_analista
                FROM Evidencia ev
                INNER JOIN Analista an ON an.id_analista = ev.id_analista
                WHERE ev.id_incidente = %s
                ORDER BY ev.data_coleta DESC, ev.id_evidencia DESC
                """,
                (id_incidente,),
            )
            incidente["evidencias"] = cursor.fetchall()

            cursor.execute(
                """
                SELECT
                    h.id_historico,
                    h.id_incidente,
                    h.id_analista,
                    h.evento,
                    h.detalhes,
                    h.data_registro,
                    an.nome AS nome_analista
                FROM Historico_Incidente h
                LEFT JOIN Analista an ON an.id_analista = h.id_analista
                WHERE h.id_incidente = %s
                ORDER BY h.data_registro DESC, h.id_historico DESC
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
