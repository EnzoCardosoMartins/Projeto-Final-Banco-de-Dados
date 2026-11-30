SET NAMES utf8mb4;

-- view de incidentes criticos e altos em aberto
CREATE OR REPLACE VIEW vw_incidentes_criticos_abertos AS
SELECT
    i.id_incidente,
    i.titulo,
    i.descricao,
    i.status,
    i.severidade,
    i.data_abertura,
    o.id_organizacao,
    o.nome AS nome_organizacao,
    o.cnpj AS cnpj_organizacao,
    e.id_equipe AS id_equipe_responsavel,
    e.nome AS nome_equipe,
    e.nivel AS nivel_equipe,
    COUNT(DISTINCT ia.id_ativo) AS total_ativos_afetados,
    COUNT(DISTINCT ev.id_evidencia) AS total_evidencias
FROM Incidente i
INNER JOIN Organizacao o ON o.id_organizacao = i.id_organizacao
INNER JOIN Equipe e ON e.id_equipe = i.id_equipe_responsavel
LEFT JOIN Incidente_Ativo ia ON ia.id_incidente = i.id_incidente
LEFT JOIN Evidencia ev ON ev.id_incidente = i.id_incidente
WHERE i.status != 'Encerrado'
  AND i.severidade IN ('Crítica', 'Alta')
GROUP BY
    i.id_incidente,
    i.titulo,
    i.descricao,
    i.status,
    i.severidade,
    i.data_abertura,
    o.id_organizacao,
    o.nome,
    o.cnpj,
    e.id_equipe,
    e.nome,
    e.nivel;

DELIMITER //

-- escalonamento automatico de incidentes criticos para equipe N3
CREATE TRIGGER trg_escalar_incidente_critico_bi
BEFORE INSERT ON Incidente
FOR EACH ROW
BEGIN
    DECLARE v_id_equipe_n3 INT;

    IF NEW.severidade = 'Crítica' THEN
        SELECT id_equipe INTO v_id_equipe_n3
        FROM Equipe
        WHERE nivel = 'N3 - CSIRT/Especialista'
        LIMIT 1;

        SET NEW.status = 'Escalado';

        IF v_id_equipe_n3 IS NOT NULL THEN
            SET NEW.id_equipe_responsavel = v_id_equipe_n3;
        END IF;
    END IF;
END //

-- auditoria automatica na abertura de incidente
CREATE TRIGGER trg_auditar_incidente_ai
AFTER INSERT ON Incidente
FOR EACH ROW
BEGIN
    IF NEW.severidade = 'Crítica' THEN
        INSERT INTO Historico_Incidente (id_incidente, id_analista, evento, detalhes)
        VALUES (
            NEW.id_incidente,
            NULL,
            'Abertura com Escalonamento Automático',
            CONCAT('Incidente "', NEW.titulo, '" criado com severidade Crítica e escalado automaticamente para a equipe N3/CSIRT.')
        );
    ELSE
        INSERT INTO Historico_Incidente (id_incidente, id_analista, evento, detalhes)
        VALUES (
            NEW.id_incidente,
            NULL,
            'Abertura de Incidente',
            CONCAT('Incidente "', NEW.titulo, '" registrado com severidade ', NEW.severidade, ' e status inicial ', NEW.status, '.')
        );
    END IF;
END //

-- procedure de encerramento formal de incidente
CREATE PROCEDURE sp_encerrar_incidente(
    IN p_id_incidente INT,
    IN p_id_analista INT,
    IN p_licoes_aprendidas TEXT
)
BEGIN
    DECLARE v_id_alerta INT;
    DECLARE v_existe INT DEFAULT 0;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT COUNT(*), MAX(id_alerta)
    INTO v_existe, v_id_alerta
    FROM Incidente
    WHERE id_incidente = p_id_incidente;

    IF v_existe = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Incidente não encontrado para encerramento.';
    END IF;

    UPDATE Incidente
    SET status = 'Encerrado',
        data_encerramento = NOW(),
        licoes_aprendidas = p_licoes_aprendidas
    WHERE id_incidente = p_id_incidente;

    IF v_id_alerta IS NOT NULL THEN
        UPDATE Alerta
        SET status = 'Resolvido'
        WHERE id_alerta = v_id_alerta;
    END IF;

    INSERT INTO Historico_Incidente (id_incidente, id_analista, evento, detalhes)
    VALUES (
        p_id_incidente,
        p_id_analista,
        'Encerramento Formal',
        CONCAT('Incidente encerrado formalmente. Lições aprendidas: ', COALESCE(p_licoes_aprendidas, 'Não registradas'))
    );

    COMMIT;
END //

DELIMITER ;
