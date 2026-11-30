from app.db import get_connection, get_cursor
from app.models.schemas import AlertaCreate, AlertaUpdate, PromoverAlertaRequest


class AlertaRepository:
    def list_all(self, status: str | None = None) -> list[dict]:
        sql = """
            SELECT
                al.id_alerta,
                al.id_acesso,
                al.descricao,
                al.status,
                al.data_hora,
                al.tipo,
                al.severidade,
                ac.sistema AS acesso_sistema,
                ac.usuario AS acesso_usuario,
                ac.ip AS acesso_ip,
                ac.id_organizacao AS id_organizacao_sugerida,
                o.nome AS nome_organizacao_sugerida
            FROM Alerta al
            LEFT JOIN Acesso ac ON ac.id_acesso = al.id_acesso
            LEFT JOIN Organizacao o ON o.id_organizacao = ac.id_organizacao
        """
        params: tuple = ()
        if status:
            sql += " WHERE al.status = %s"
            params = (status,)
        sql += " ORDER BY al.data_hora DESC, al.id_alerta DESC"
        with get_cursor() as (_, cursor):
            cursor.execute(sql, params)
            return cursor.fetchall()

    def get_by_id(self, id_alerta: int) -> dict | None:
        sql = """
            SELECT
                al.id_alerta,
                al.id_acesso,
                al.descricao,
                al.status,
                al.data_hora,
                al.tipo,
                al.severidade,
                ac.sistema AS acesso_sistema,
                ac.usuario AS acesso_usuario,
                ac.ip AS acesso_ip,
                ac.id_organizacao AS id_organizacao_sugerida,
                o.nome AS nome_organizacao_sugerida
            FROM Alerta al
            LEFT JOIN Acesso ac ON ac.id_acesso = al.id_acesso
            LEFT JOIN Organizacao o ON o.id_organizacao = ac.id_organizacao
            WHERE al.id_alerta = %s
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql, (id_alerta,))
            return cursor.fetchone()

    def create(self, payload: AlertaCreate) -> dict:
        sql = """
            INSERT INTO Alerta (id_acesso, descricao, status, data_hora, tipo, severidade)
            VALUES (%s, %s, %s, COALESCE(%s, NOW()), %s, %s)
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    payload.id_acesso,
                    payload.descricao,
                    payload.status,
                    payload.data_hora,
                    payload.tipo,
                    payload.severidade,
                ),
            )
            new_id = cursor.lastrowid
        return self.get_by_id(new_id)

    def update(self, id_alerta: int, payload: AlertaUpdate) -> dict | None:
        sql = """
            UPDATE Alerta
            SET id_acesso = %s, descricao = %s, status = %s,
                data_hora = COALESCE(%s, data_hora), tipo = %s, severidade = %s
            WHERE id_alerta = %s
        """
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(
                sql,
                (
                    payload.id_acesso,
                    payload.descricao,
                    payload.status,
                    payload.data_hora,
                    payload.tipo,
                    payload.severidade,
                    id_alerta,
                ),
            )
            if cursor.rowcount == 0 and self.get_by_id(id_alerta) is None:
                return None
        return self.get_by_id(id_alerta)

    def delete(self, id_alerta: int) -> bool:
        sql = "DELETE FROM Alerta WHERE id_alerta = %s"
        with get_cursor(commit=True) as (_, cursor):
            cursor.execute(sql, (id_alerta,))
            return cursor.rowcount > 0

    def promover_para_incidente(self, id_alerta: int, payload: PromoverAlertaRequest) -> int:
        """
        Transação multi-tabela:
        1. Valida o alerta
        2. Insere o Incidente (triggers de escalonamento e auditoria disparam automaticamente)
        3. Vincula ativos em Incidente_Ativo
        4. Atualiza Alerta.status = 'Convertido'
        5. Registra Acao_Resposta inicial (e Equipe_Acao correspondente)
        """
        with get_connection(autocommit=False) as conn:
            cursor = conn.cursor(dictionary=True)
            try:
                conn.start_transaction()

                cursor.execute(
                    "SELECT id_alerta, status FROM Alerta WHERE id_alerta = %s FOR UPDATE",
                    (id_alerta,),
                )
                alerta = cursor.fetchone()
                if not alerta:
                    raise LookupError("Alerta não encontrado.")
                if alerta["status"] in ("Convertido", "Resolvido"):
                    raise ValueError(
                        f"Não é possível promover um alerta com status '{alerta['status']}'."
                    )

                cursor.execute(
                    """
                    INSERT INTO Incidente (
                        id_organizacao, id_alerta, id_equipe_responsavel,
                        titulo, descricao, status, severidade
                    )
                    VALUES (%s, %s, %s, %s, %s, 'Aberto', %s)
                    """,
                    (
                        payload.id_organizacao,
                        id_alerta,
                        payload.id_equipe_responsavel,
                        payload.titulo,
                        payload.descricao,
                        payload.severidade,
                    ),
                )
                id_incidente = cursor.lastrowid

                if payload.id_ativos:
                    unique_ativos = list(dict.fromkeys(payload.id_ativos))
                    cursor.executemany(
                        "INSERT INTO Incidente_Ativo (id_incidente, id_ativo) VALUES (%s, %s)",
                        [(id_incidente, id_ativo) for id_ativo in unique_ativos],
                    )

                cursor.execute(
                    "UPDATE Alerta SET status = 'Convertido' WHERE id_alerta = %s",
                    (id_alerta,),
                )

                cursor.execute(
                    """
                    INSERT INTO Acao_Resposta (id_incidente, id_analista, tipo, descricao, resultado)
                    VALUES (%s, %s, %s, %s, %s)
                    """,
                    (
                        id_incidente,
                        payload.id_analista,
                        payload.tipo_acao,
                        payload.descricao_acao,
                        payload.resultado_acao,
                    ),
                )
                id_acao = cursor.lastrowid

                cursor.execute(
                    "SELECT id_equipe_responsavel FROM Incidente WHERE id_incidente = %s",
                    (id_incidente,),
                )
                inc_row = cursor.fetchone()
                if inc_row:
                    cursor.execute(
                        "INSERT IGNORE INTO Equipe_Acao (id_acao, id_equipe) VALUES (%s, %s)",
                        (id_acao, inc_row["id_equipe_responsavel"]),
                    )

                conn.commit()
                return id_incidente
            except Exception:
                conn.rollback()
                raise
            finally:
                cursor.close()
