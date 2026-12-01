SET NAMES utf8mb4;

-- Tabela Organizacao
CREATE TABLE Organizacao (
    id_organizacao INT AUTO_INCREMENT PRIMARY KEY,
    cnpj VARCHAR(18) NOT NULL UNIQUE,
    nome VARCHAR(150) NOT NULL,
    email VARCHAR(150),
    CONSTRAINT chk_organizacao_cnpj CHECK (CHAR_LENGTH(cnpj) >= 14),
    CONSTRAINT chk_organizacao_nome CHECK (CHAR_LENGTH(nome) >= 2),
    CONSTRAINT chk_organizacao_email CHECK (email IS NULL OR email LIKE '%_@_%')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Equipe
CREATE TABLE Equipe (
    id_equipe INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    especialidade VARCHAR(120),
    nivel ENUM('N1 - Triagem', 'N2 - Resposta', 'N3 - CSIRT/Especialista') NOT NULL,
    CONSTRAINT chk_equipe_nome CHECK (CHAR_LENGTH(nome) >= 2)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Analista
CREATE TABLE Analista (
    id_analista INT AUTO_INCREMENT PRIMARY KEY,
    id_equipe INT NOT NULL,
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,
    cargo VARCHAR(100),
    nivel VARCHAR(50),
    CONSTRAINT chk_analista_nome CHECK (CHAR_LENGTH(nome) >= 2),
    CONSTRAINT chk_analista_email CHECK (email LIKE '%_@_%'),
    CONSTRAINT fk_analista_equipe FOREIGN KEY (id_equipe)
        REFERENCES Equipe(id_equipe) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Ativo
CREATE TABLE Ativo (
    id_ativo INT AUTO_INCREMENT PRIMARY KEY,
    id_organizacao INT NOT NULL,
    nome VARCHAR(120) NOT NULL,
    tipo VARCHAR(80),
    ip VARCHAR(45),
    criticidade ENUM('Baixa', 'Média', 'Alta', 'Crítica') NOT NULL,
    status ENUM('Ativo', 'Isolado', 'Em Manutenção', 'Desativado') NOT NULL DEFAULT 'Ativo',
    CONSTRAINT chk_ativo_nome CHECK (CHAR_LENGTH(nome) >= 2),
    CONSTRAINT fk_ativo_organizacao FOREIGN KEY (id_organizacao)
        REFERENCES Organizacao(id_organizacao) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Vulnerabilidade
CREATE TABLE Vulnerabilidade (
    id_vulnerabilidade INT AUTO_INCREMENT PRIMARY KEY,
    codigo_cve VARCHAR(30) NOT NULL UNIQUE,
    descricao TEXT,
    severidade ENUM('Baixa', 'Média', 'Alta', 'Crítica') NOT NULL,
    cvss DECIMAL(3,1),
    data_publicacao DATE,
    CONSTRAINT chk_vulnerabilidade_cve CHECK (CHAR_LENGTH(codigo_cve) >= 5),
    CONSTRAINT chk_vulnerabilidade_cvss CHECK (cvss IS NULL OR cvss BETWEEN 0 AND 10)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Acesso
CREATE TABLE Acesso (
    id_acesso INT AUTO_INCREMENT PRIMARY KEY,
    id_organizacao INT NOT NULL,
    sistema VARCHAR(100),
    usuario VARCHAR(100),
    ip VARCHAR(45),
    data_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    tipo VARCHAR(80),
    resultado ENUM('Sucesso', 'Falha', 'Bloqueado') NOT NULL,
    CONSTRAINT fk_acesso_organizacao FOREIGN KEY (id_organizacao)
        REFERENCES Organizacao(id_organizacao) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Alerta
CREATE TABLE Alerta (
    id_alerta INT AUTO_INCREMENT PRIMARY KEY,
    id_acesso INT NULL,
    descricao TEXT,
    status ENUM('Novo', 'Em Triagem', 'Convertido', 'Falso Positivo', 'Resolvido') NOT NULL DEFAULT 'Novo',
    data_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    tipo VARCHAR(100),
    severidade ENUM('Baixa', 'Média', 'Alta', 'Crítica') NOT NULL,
    CONSTRAINT fk_alerta_acesso FOREIGN KEY (id_acesso)
        REFERENCES Acesso(id_acesso) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Incidente
CREATE TABLE Incidente (
    id_incidente INT AUTO_INCREMENT PRIMARY KEY,
    id_organizacao INT NOT NULL,
    id_alerta INT NULL,
    id_equipe_responsavel INT NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT,
    status ENUM('Aberto', 'Em Investigação', 'Contido', 'Escalado', 'Encerrado') NOT NULL DEFAULT 'Aberto',
    severidade ENUM('Baixa', 'Média', 'Alta', 'Crítica') NOT NULL,
    data_abertura DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_encerramento DATETIME NULL,
    licoes_aprendidas TEXT NULL,
    CONSTRAINT chk_incidente_titulo CHECK (CHAR_LENGTH(titulo) >= 3),
    CONSTRAINT chk_incidente_datas CHECK (data_encerramento IS NULL OR data_encerramento >= data_abertura),
    CONSTRAINT chk_incidente_encerrado CHECK (status <> 'Encerrado' OR data_encerramento IS NOT NULL),
    CONSTRAINT fk_incidente_organizacao FOREIGN KEY (id_organizacao)
        REFERENCES Organizacao(id_organizacao) ON DELETE RESTRICT,
    CONSTRAINT fk_incidente_alerta FOREIGN KEY (id_alerta)
        REFERENCES Alerta(id_alerta) ON DELETE SET NULL,
    CONSTRAINT fk_incidente_equipe FOREIGN KEY (id_equipe_responsavel)
        REFERENCES Equipe(id_equipe) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Evidencia
CREATE TABLE Evidencia (
    id_evidencia INT AUTO_INCREMENT PRIMARY KEY,
    id_incidente INT NOT NULL,
    id_analista INT NOT NULL,
    descricao TEXT,
    nome_arquivo VARCHAR(255) NOT NULL,
    tipo_mime VARCHAR(100) NOT NULL,
    hash_arquivo VARCHAR(64) NOT NULL DEFAULT '',
    arquivo_binario LONGBLOB NOT NULL,
    data_coleta DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_evidencia_incidente FOREIGN KEY (id_incidente)
        REFERENCES Incidente(id_incidente) ON DELETE CASCADE,
    CONSTRAINT fk_evidencia_analista FOREIGN KEY (id_analista)
        REFERENCES Analista(id_analista) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Acao_Resposta
CREATE TABLE Acao_Resposta (
    id_acao INT AUTO_INCREMENT PRIMARY KEY,
    id_incidente INT NOT NULL,
    id_analista INT NOT NULL,
    tipo VARCHAR(100),
    descricao TEXT,
    data_hora DATETIME DEFAULT CURRENT_TIMESTAMP,
    resultado VARCHAR(150),
    CONSTRAINT fk_acao_incidente FOREIGN KEY (id_incidente)
        REFERENCES Incidente(id_incidente) ON DELETE CASCADE,
    CONSTRAINT fk_acao_analista FOREIGN KEY (id_analista)
        REFERENCES Analista(id_analista) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Historico_Incidente
CREATE TABLE Historico_Incidente (
    id_historico INT AUTO_INCREMENT PRIMARY KEY,
    id_incidente INT NOT NULL,
    id_analista INT NULL,
    evento VARCHAR(100) NOT NULL,
    detalhes TEXT,
    data_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_historico_incidente FOREIGN KEY (id_incidente)
        REFERENCES Incidente(id_incidente) ON DELETE CASCADE,
    CONSTRAINT fk_historico_analista FOREIGN KEY (id_analista)
        REFERENCES Analista(id_analista) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabelas associativas (relacionamentos N:M)

-- Tabela Ativo_Vulnerabilidade
CREATE TABLE Ativo_Vulnerabilidade (
    id_ativo INT NOT NULL,
    id_vulnerabilidade INT NOT NULL,
    data_deteccao DATE,
    status_correcao ENUM('Pendente', 'Mitigada', 'Corrigida') NOT NULL DEFAULT 'Pendente',
    PRIMARY KEY (id_ativo, id_vulnerabilidade),
    CONSTRAINT fk_av_ativo FOREIGN KEY (id_ativo)
        REFERENCES Ativo(id_ativo) ON DELETE CASCADE,
    CONSTRAINT fk_av_vulnerabilidade FOREIGN KEY (id_vulnerabilidade)
        REFERENCES Vulnerabilidade(id_vulnerabilidade) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Incidente_Ativo
CREATE TABLE Incidente_Ativo (
    id_incidente INT NOT NULL,
    id_ativo INT NOT NULL,
    PRIMARY KEY (id_incidente, id_ativo),
    CONSTRAINT fk_ia_incidente FOREIGN KEY (id_incidente)
        REFERENCES Incidente(id_incidente) ON DELETE CASCADE,
    CONSTRAINT fk_ia_ativo FOREIGN KEY (id_ativo)
        REFERENCES Ativo(id_ativo) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Tabela Equipe_Acao
CREATE TABLE Equipe_Acao (
    id_acao INT NOT NULL,
    id_equipe INT NOT NULL,
    PRIMARY KEY (id_acao, id_equipe),
    CONSTRAINT fk_ea_acao FOREIGN KEY (id_acao)
        REFERENCES Acao_Resposta(id_acao) ON DELETE CASCADE,
    CONSTRAINT fk_ea_equipe FOREIGN KEY (id_equipe)
        REFERENCES Equipe(id_equipe) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
