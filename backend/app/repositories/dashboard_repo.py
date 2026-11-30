from app.db import get_cursor


class DashboardRepository:
    def listar_incidentes_criticos_abertos(self) -> list[dict]:
        sql = """
            SELECT
                id_incidente,
                titulo,
                descricao,
                status,
                severidade,
                data_abertura,
                id_organizacao,
                nome_organizacao,
                cnpj_organizacao,
                id_equipe_responsavel,
                nome_equipe,
                nivel_equipe,
                total_ativos_afetados,
                total_evidencias
            FROM vw_incidentes_criticos_abertos
            ORDER BY FIELD(severidade, 'Crítica', 'Alta'), data_abertura DESC
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql)
            return cursor.fetchall()

    def obter_resumo_kpis(self) -> dict:
        sql = """
            SELECT
                (SELECT COUNT(*) FROM Incidente WHERE status != 'Encerrado') AS incidentes_abertos,
                (SELECT COUNT(*) FROM vw_incidentes_criticos_abertos) AS incidentes_criticos_altos,
                (SELECT COUNT(*) FROM Alerta WHERE status IN ('Novo', 'Em Triagem')) AS alertas_pendentes,
                (SELECT COUNT(*) FROM Ativo WHERE status = 'Isolado') AS ativos_isolados,
                (SELECT COUNT(*) FROM Ativo_Vulnerabilidade WHERE status_correcao = 'Pendente') AS vulnerabilidades_pendentes,
                (SELECT COUNT(*) FROM Evidencia) AS total_evidencias,
                (SELECT COUNT(*) FROM Organizacao) AS total_organizacoes
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql)
            return cursor.fetchone()
