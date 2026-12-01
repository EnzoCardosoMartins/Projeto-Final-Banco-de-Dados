from app.db import get_cursor


class AcessoRepository:
    # leitura pela view vw_acessos

    def list_all(self) -> list[dict]:
        sql = "SELECT * FROM vw_acessos ORDER BY data_hora DESC"
        with get_cursor() as (_, cursor):
            cursor.execute(sql)
            return cursor.fetchall()
