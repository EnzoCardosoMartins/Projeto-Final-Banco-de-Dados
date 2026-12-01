from app.db import get_cursor


class DashboardRepository:
    # leituras pelas views vw_incidentes_criticos_abertos e vw_dashboard_kpis

    def listar_incidentes_criticos_abertos(self) -> list[dict]:
        sql = """
            SELECT * FROM vw_incidentes_criticos_abertos
            ORDER BY FIELD(severidade, 'Crítica', 'Alta'), data_abertura DESC
        """
        with get_cursor() as (_, cursor):
            cursor.execute(sql)
            return cursor.fetchall()

    def obter_resumo_kpis(self) -> dict:
        with get_cursor() as (_, cursor):
            cursor.execute("SELECT * FROM vw_dashboard_kpis")
            return cursor.fetchone()
