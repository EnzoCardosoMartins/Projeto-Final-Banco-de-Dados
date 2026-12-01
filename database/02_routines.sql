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

-- ============================================================
-- VIEWS DE CONSULTA: toda leitura feita pelo backend passa por elas.
-- O backend so aplica filtro (WHERE) e ordenacao (ORDER BY).
-- ============================================================

CREATE OR REPLACE VIEW vw_organizacoes AS
SELECT id_organizacao, cnpj, nome, email
FROM Organizacao;

CREATE OR REPLACE VIEW vw_equipes AS
SELECT id_equipe, nome, especialidade, nivel
FROM Equipe;

-- analistas com a equipe; a coluna senha_hash fica de fora da view
CREATE OR REPLACE VIEW vw_analistas AS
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
INNER JOIN Equipe e ON e.id_equipe = a.id_equipe;

CREATE OR REPLACE VIEW vw_vulnerabilidades AS
SELECT id_vulnerabilidade, codigo_cve, descricao, severidade, cvss, data_publicacao
FROM Vulnerabilidade;

-- ativos com a organizacao e o total de vulnerabilidades associadas
CREATE OR REPLACE VIEW vw_ativos AS
SELECT
    a.id_ativo,
    a.id_organizacao,
    a.nome,
    a.tipo,
    a.ip,
    a.criticidade,
    a.status,
    o.nome AS nome_organizacao,
    COUNT(av.id_vulnerabilidade) AS total_vulnerabilidades
FROM Ativo a
INNER JOIN Organizacao o ON o.id_organizacao = a.id_organizacao
LEFT JOIN Ativo_Vulnerabilidade av ON av.id_ativo = a.id_ativo
GROUP BY a.id_ativo, a.id_organizacao, a.nome, a.tipo, a.ip, a.criticidade, a.status, o.nome;

-- relacao N:M ativo x vulnerabilidade com os dados da CVE
CREATE OR REPLACE VIEW vw_ativo_vulnerabilidades AS
SELECT
    av.id_ativo,
    av.id_vulnerabilidade,
    v.codigo_cve,
    v.descricao,
    v.severidade,
    v.cvss,
    av.data_deteccao,
    av.status_correcao
FROM Ativo_Vulnerabilidade av
INNER JOIN Vulnerabilidade v ON v.id_vulnerabilidade = av.id_vulnerabilidade;

CREATE OR REPLACE VIEW vw_acessos AS
SELECT
    ac.id_acesso,
    ac.id_organizacao,
    ac.sistema,
    ac.usuario,
    ac.ip,
    ac.data_hora,
    ac.tipo,
    ac.resultado,
    o.nome AS nome_organizacao
FROM Acesso ac
INNER JOIN Organizacao o ON o.id_organizacao = ac.id_organizacao;

-- alertas com o acesso de origem e a organizacao sugerida para o incidente
CREATE OR REPLACE VIEW vw_alertas AS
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
LEFT JOIN Organizacao o ON o.id_organizacao = ac.id_organizacao;

-- incidentes com organizacao, equipe e totais de ativos e evidencias
CREATE OR REPLACE VIEW vw_incidentes AS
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
GROUP BY
    i.id_incidente, i.id_organizacao, i.id_alerta, i.id_equipe_responsavel,
    i.titulo, i.descricao, i.status, i.severidade, i.data_abertura,
    i.data_encerramento, i.licoes_aprendidas, o.nome, e.nome, e.nivel;

-- ativos afetados por cada incidente (relacao N:M)
CREATE OR REPLACE VIEW vw_incidente_ativos AS
SELECT
    ia.id_incidente,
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
INNER JOIN Organizacao o ON o.id_organizacao = a.id_organizacao;

-- acoes de resposta com o analista e as equipes envolvidas (N:M agregada em texto)
CREATE OR REPLACE VIEW vw_acoes_resposta AS
SELECT
    ar.id_acao,
    ar.id_incidente,
    ar.id_analista,
    ar.tipo,
    ar.descricao,
    ar.data_hora,
    ar.resultado,
    an.nome AS nome_analista,
    GROUP_CONCAT(e.id_equipe ORDER BY e.id_equipe SEPARATOR ',') AS equipes_ids,
    GROUP_CONCAT(e.nome ORDER BY e.id_equipe SEPARATOR '||') AS equipes_nomes
FROM Acao_Resposta ar
INNER JOIN Analista an ON an.id_analista = ar.id_analista
LEFT JOIN Equipe_Acao ea ON ea.id_acao = ar.id_acao
LEFT JOIN Equipe e ON e.id_equipe = ea.id_equipe
GROUP BY
    ar.id_acao, ar.id_incidente, ar.id_analista, ar.tipo,
    ar.descricao, ar.data_hora, ar.resultado, an.nome;

-- evidencias com tamanho calculado, analista e incidente
CREATE OR REPLACE VIEW vw_evidencias AS
SELECT
    ev.id_evidencia,
    ev.id_incidente,
    ev.id_analista,
    ev.descricao,
    ev.nome_arquivo,
    ev.tipo_mime,
    ev.hash_arquivo,
    ev.arquivo_binario,
    OCTET_LENGTH(ev.arquivo_binario) AS tamanho_bytes,
    ev.data_coleta,
    an.nome AS nome_analista,
    i.titulo AS titulo_incidente
FROM Evidencia ev
INNER JOIN Analista an ON an.id_analista = ev.id_analista
INNER JOIN Incidente i ON i.id_incidente = ev.id_incidente;

-- trilha de auditoria (preenchida pelos triggers e procedures)
CREATE OR REPLACE VIEW vw_historico_incidentes AS
SELECT
    h.id_historico,
    h.id_incidente,
    h.id_analista,
    h.evento,
    h.detalhes,
    h.data_registro,
    an.nome AS nome_analista
FROM Historico_Incidente h
LEFT JOIN Analista an ON an.id_analista = h.id_analista;

-- indicadores do painel em uma unica linha
CREATE OR REPLACE VIEW vw_dashboard_kpis AS
SELECT
    (SELECT COUNT(*) FROM Incidente WHERE status <> 'Encerrado') AS incidentes_abertos,
    (SELECT COUNT(*) FROM vw_incidentes_criticos_abertos) AS incidentes_criticos_altos,
    (SELECT COUNT(*) FROM Alerta WHERE status IN ('Novo', 'Em Triagem')) AS alertas_pendentes,
    (SELECT COUNT(*) FROM Ativo WHERE status = 'Isolado') AS ativos_isolados,
    (SELECT COUNT(*) FROM Ativo_Vulnerabilidade WHERE status_correcao = 'Pendente') AS vulnerabilidades_pendentes,
    (SELECT COUNT(*) FROM Evidencia) AS total_evidencias,
    (SELECT COUNT(*) FROM Organizacao) AS total_organizacoes;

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

    -- incidente ja cadastrado como encerrado recebe a data de encerramento
    IF NEW.status = 'Encerrado' AND NEW.data_encerramento IS NULL THEN
        SET NEW.data_encerramento = NOW();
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

-- data de encerramento controlada pelo banco em qualquer alteracao de status
CREATE TRIGGER trg_data_encerramento_incidente_bu
BEFORE UPDATE ON Incidente
FOR EACH ROW
BEGIN
    IF NEW.status = 'Encerrado' AND OLD.status <> 'Encerrado' THEN
        SET NEW.data_encerramento = NOW();
    ELSEIF NEW.status <> 'Encerrado' THEN
        -- incidente reaberto perde a data de encerramento
        SET NEW.data_encerramento = NULL;
    END IF;
END //

-- auditoria automatica de toda mudanca de status
CREATE TRIGGER trg_auditar_status_incidente_au
AFTER UPDATE ON Incidente
FOR EACH ROW
BEGIN
    IF NEW.status <> OLD.status THEN
        INSERT INTO Historico_Incidente (id_incidente, id_analista, evento, detalhes)
        VALUES (
            NEW.id_incidente,
            NULL,
            'Mudança de Status',
            CONCAT('Status alterado de "', OLD.status, '" para "', NEW.status, '".')
        );
    END IF;
END //

-- hash SHA-256 da evidencia calculado pelo proprio banco
CREATE TRIGGER trg_hash_evidencia_bi
BEFORE INSERT ON Evidencia
FOR EACH ROW
BEGIN
    SET NEW.hash_arquivo = SHA2(NEW.arquivo_binario, 256);
END //

CREATE TRIGGER trg_hash_evidencia_bu
BEFORE UPDATE ON Evidencia
FOR EACH ROW
BEGIN
    SET NEW.hash_arquivo = SHA2(NEW.arquivo_binario, 256);
END //

-- procedure de encerramento formal de incidente
CREATE PROCEDURE sp_encerrar_incidente(
    IN p_id_incidente INT,
    IN p_id_analista INT,
    IN p_licoes_aprendidas TEXT
)
BEGIN
    DECLARE v_id_alerta INT;
    DECLARE v_status VARCHAR(30);
    DECLARE v_existe INT DEFAULT 0;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT COUNT(*), MAX(id_alerta), MAX(status)
    INTO v_existe, v_id_alerta, v_status
    FROM Incidente
    WHERE id_incidente = p_id_incidente
    FOR UPDATE;

    IF v_existe = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Incidente não encontrado para encerramento.';
    END IF;

    IF v_status = 'Encerrado' THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Este incidente já está encerrado.';
    END IF;

    -- data_encerramento e preenchida pelo trigger trg_data_encerramento_incidente_bu
    UPDATE Incidente
    SET status = 'Encerrado',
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

-- procedure de promocao de alerta para incidente (transacao unica)
CREATE PROCEDURE sp_promover_alerta(
    IN p_id_alerta INT,
    IN p_id_organizacao INT,
    IN p_id_equipe_responsavel INT,
    IN p_titulo VARCHAR(150),
    IN p_descricao TEXT,
    IN p_severidade VARCHAR(20),
    IN p_ids_ativos JSON,
    IN p_id_analista INT,
    IN p_tipo_acao VARCHAR(100),
    IN p_descricao_acao TEXT,
    IN p_resultado_acao VARCHAR(150),
    OUT p_id_incidente INT
)
BEGIN
    DECLARE v_status_alerta VARCHAR(30);
    DECLARE v_id_acao INT;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    -- trava o alerta para impedir promocao simultanea
    SELECT status INTO v_status_alerta
    FROM Alerta
    WHERE id_alerta = p_id_alerta
    FOR UPDATE;

    IF v_status_alerta IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Alerta não encontrado.';
    END IF;

    IF v_status_alerta IN ('Convertido', 'Resolvido') THEN
        SET @msg_promover = CONCAT('Não é possível promover um alerta com status ''', v_status_alerta, '''.');
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = @msg_promover;
    END IF;

    -- triggers de escalonamento e auditoria disparam neste INSERT
    INSERT INTO Incidente (
        id_organizacao, id_alerta, id_equipe_responsavel,
        titulo, descricao, status, severidade
    )
    VALUES (
        p_id_organizacao, p_id_alerta, p_id_equipe_responsavel,
        p_titulo, p_descricao, 'Aberto', p_severidade
    );
    SET p_id_incidente = LAST_INSERT_ID();

    -- ativos afetados recebidos como array JSON, sem repeticao
    IF p_ids_ativos IS NOT NULL THEN
        INSERT INTO Incidente_Ativo (id_incidente, id_ativo)
        SELECT DISTINCT p_id_incidente, j.id_ativo
        FROM JSON_TABLE(p_ids_ativos, '$[*]' COLUMNS (id_ativo INT PATH '$')) AS j;
    END IF;

    UPDATE Alerta
    SET status = 'Convertido'
    WHERE id_alerta = p_id_alerta;

    INSERT INTO Acao_Resposta (id_incidente, id_analista, tipo, descricao, resultado)
    VALUES (p_id_incidente, p_id_analista, p_tipo_acao, p_descricao_acao, p_resultado_acao);
    SET v_id_acao = LAST_INSERT_ID();

    -- acao inicial vinculada a equipe responsavel final (apos possivel escalonamento)
    INSERT INTO Equipe_Acao (id_acao, id_equipe)
    SELECT v_id_acao, id_equipe_responsavel
    FROM Incidente
    WHERE id_incidente = p_id_incidente;

    COMMIT;
END //

DELIMITER ;
