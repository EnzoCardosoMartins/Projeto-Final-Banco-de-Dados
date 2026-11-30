SET NAMES utf8mb4;

-- organizacoes atendidas pelo SOC
INSERT INTO Organizacao (cnpj, nome, email) VALUES
('12.345.678/0001-90', 'Banco Cerrado Digital S.A.', 'seguranca@bancocerrado.com.br'),
('23.456.789/0001-01', 'Hospital Santa Helena Brasília', 'ti.seguranca@santahelenadf.org.br'),
('34.567.890/0001-12', 'TransPlanalto Logística Ltda', 'infra@transplanalto.com.br'),
('45.678.901/0001-23', 'AgroTech Centro-Oeste S.A.', 'soc@agrotechco.com.br'),
('56.789.012/0001-34', 'Energia Goiás Distribuição', 'ciberseguranca@energiagoias.com.br'),
('67.890.123/0001-45', 'Rede FarmaBrasil Comércio', 'secops@farmabrasil.com.br'),
('78.901.234/0001-56', 'Instituto Educacional Alvorada', 'suporte.ti@alvorada.edu.br'),
('89.012.345/0001-67', 'Construtora Horizonte Engenharia', 'ti@horizonteeng.com.br'),
('90.123.456/0001-78', 'VeloPay Pagamentos S.A.', 'csirt@velopay.com.br'),
('01.234.567/0001-89', 'Clínica Diagnóstica Vida Plena', 'seguranca@vidaplena.med.br');

-- equipes de operacao e resposta
INSERT INTO Equipe (nome, especialidade, nivel) VALUES
('Monitoramento 24x7', 'Triagem de Alertas e SIEM', 'N1 - Triagem'),
('Resposta a Incidentes', 'Contenção e Análise de Rede', 'N2 - Resposta'),
('Segurança em Nuvem e Aplicações', 'WAF, IAM e Workloads Cloud', 'N2 - Resposta'),
('CSIRT Forense e Ameaças', 'Malware, Forense Digital e Crises', 'N3 - CSIRT/Especialista');

-- analistas do SOC
INSERT INTO Analista (id_equipe, nome, email, senha_hash, cargo, nivel) VALUES
(1, 'Lucas Ferreira Mendes', 'lucas.mendes@socbrasil.com.br', '$2b$12$KIXQ4m7p9q2L8vN1wR5tOeY6uH3jB8cD2fG4hJ7kL9mN0pQ1rS2tU', 'Analista de Monitoramento', 'Júnior'),
(1, 'Mariana Costa Oliveira', 'mariana.oliveira@socbrasil.com.br', '$2b$12$KIXQ4m7p9q2L8vN1wR5tOeY6uH3jB8cD2fG4hJ7kL9mN0pQ1rS2tU', 'Analista de Triagem', 'Júnior'),
(1, 'Pedro Henrique Rocha', 'pedro.rocha@socbrasil.com.br', '$2b$12$KIXQ4m7p9q2L8vN1wR5tOeY6uH3jB8cD2fG4hJ7kL9mN0pQ1rS2tU', 'Analista SIEM', 'Pleno'),
(2, 'Camila Ribeiro Santos', 'camila.santos@socbrasil.com.br', '$2b$12$KIXQ4m7p9q2L8vN1wR5tOeY6uH3jB8cD2fG4hJ7kL9mN0pQ1rS2tU', 'Analista de Resposta a Incidentes', 'Pleno'),
(2, 'Rafael Almeida Duarte', 'rafael.duarte@socbrasil.com.br', '$2b$12$KIXQ4m7p9q2L8vN1wR5tOeY6uH3jB8cD2fG4hJ7kL9mN0pQ1rS2tU', 'Engenheiro de Segurança de Rede', 'Sênior'),
(2, 'Juliana Nogueira Lima', 'juliana.lima@socbrasil.com.br', '$2b$12$KIXQ4m7p9q2L8vN1wR5tOeY6uH3jB8cD2fG4hJ7kL9mN0pQ1rS2tU', 'Analista de Contenção', 'Pleno'),
(3, 'Thiago Barbosa Vieira', 'thiago.vieira@socbrasil.com.br', '$2b$12$KIXQ4m7p9q2L8vN1wR5tOeY6uH3jB8cD2fG4hJ7kL9mN0pQ1rS2tU', 'Especialista em Cloud Security', 'Sênior'),
(3, 'Beatriz Martins Azevedo', 'beatriz.azevedo@socbrasil.com.br', '$2b$12$KIXQ4m7p9q2L8vN1wR5tOeY6uH3jB8cD2fG4hJ7kL9mN0pQ1rS2tU', 'Analista AppSec', 'Pleno'),
(4, 'André Luiz Cavalcanti', 'andre.cavalcanti@socbrasil.com.br', '$2b$12$KIXQ4m7p9q2L8vN1wR5tOeY6uH3jB8cD2fG4hJ7kL9mN0pQ1rS2tU', 'Especialista Forense CSIRT', 'Sênior'),
(4, 'Fernanda Teixeira Campos', 'fernanda.campos@socbrasil.com.br', '$2b$12$KIXQ4m7p9q2L8vN1wR5tOeY6uH3jB8cD2fG4hJ7kL9mN0pQ1rS2tU', 'Líder de Resposta a Crises', 'Especialista');

-- ativos monitorados
INSERT INTO Ativo (id_organizacao, nome, tipo, ip, criticidade, status) VALUES
(1, 'srv-pix-core-01', 'Servidor de Aplicação', '10.10.1.24', 'Crítica', 'Ativo'),
(1, 'db-transacional-01', 'Banco de Dados', '10.10.2.15', 'Crítica', 'Ativo'),
(1, 'fw-borda-cerrado', 'Firewall', '187.45.120.2', 'Crítica', 'Ativo'),
(2, 'srv-prontuario-pep', 'Servidor de Aplicação', '10.20.4.18', 'Crítica', 'Isolado'),
(2, 'ad-dc01-hospital', 'Controlador de Domínio', '10.20.1.10', 'Alta', 'Ativo'),
(3, 'vpn-gw-planalto', 'Gateway VPN', '200.155.82.14', 'Alta', 'Ativo'),
(4, 'erp-agro-prod', 'Servidor ERP', '10.40.3.50', 'Alta', 'Ativo'),
(5, 'scada-subestacao-03', 'Controlador Industrial', '172.16.80.12', 'Crítica', 'Isolado'),
(6, 'portal-ecommerce-fb', 'Servidor Web', '10.60.5.33', 'Alta', 'Ativo'),
(7, 'moodle-academico', 'Servidor Web', '10.70.2.40', 'Média', 'Em Manutenção'),
(8, 'fs-projetos-eng', 'Servidor de Arquivos', '10.80.1.22', 'Média', 'Ativo'),
(9, 'api-gateway-velopay', 'API Gateway', '10.90.0.10', 'Crítica', 'Ativo'),
(10, 'pacs-imagens-01', 'Servidor PACS', '10.100.3.14', 'Alta', 'Ativo');

-- vulnerabilidades conhecidas
INSERT INTO Vulnerabilidade (codigo_cve, descricao, severidade, cvss, data_publicacao) VALUES
('CVE-2024-21762', 'Escrita fora dos limites no FortiOS SSL VPN permitindo execução remota de código', 'Crítica', 9.8, '2024-02-09'),
('CVE-2023-4966', 'Vazamento de memória em sessões do NetScaler ADC e Gateway (Citrix Bleed)', 'Crítica', 9.4, '2023-10-10'),
('CVE-2024-3400', 'Injeção de comandos no recurso GlobalProtect de firewalls PAN-OS', 'Crítica', 10.0, '2024-04-12'),
('CVE-2024-6387', 'Condição de corrida no servidor OpenSSH (regreSSHion) em sistemas Linux', 'Alta', 8.1, '2024-07-01'),
('CVE-2023-22515', 'Escalonamento de privilégios no Atlassian Confluence Data Center', 'Crítica', 9.8, '2023-10-04'),
('CVE-2024-27198', 'Contorno de autenticação no servidor web do JetBrains TeamCity', 'Crítica', 9.8, '2024-03-04'),
('CVE-2023-34362', 'Injeção de SQL na interface web do MOVEit Transfer', 'Crítica', 9.8, '2023-06-02'),
('CVE-2023-38831', 'Execução arbitrária de código ao abrir arquivos compactados maliciosos no WinRAR', 'Alta', 7.8, '2023-08-23'),
('CVE-2024-3094', 'Backdoor inserido nas bibliotecas xz-utils versões 5.6.0 e 5.6.1', 'Crítica', 10.0, '2024-03-29'),
('CVE-2023-46604', 'Execução remota de código por desserialização insegura no Apache ActiveMQ', 'Crítica', 9.8, '2023-10-27'),
('CVE-2024-23897', 'Leitura arbitrária de arquivos pela CLI do Jenkins', 'Alta', 8.8, '2024-01-24'),
('CVE-2023-20198', 'Criação indevida de conta privilegiada na interface web do Cisco IOS XE', 'Crítica', 10.0, '2023-10-16');

-- registros de acesso
INSERT INTO Acesso (id_organizacao, sistema, usuario, ip, data_hora, tipo, resultado) VALUES
(1, 'Core PIX Admin', 'svc_deploy', '185.220.101.44', '2025-11-10 02:14:22', 'SSH', 'Falha'),
(1, 'Core PIX Admin', 'svc_deploy', '185.220.101.44', '2025-11-10 02:16:05', 'SSH', 'Sucesso'),
(2, 'Active Directory', 'dr.marcelo.silva', '10.20.8.71', '2025-11-12 09:42:10', 'SMB', 'Sucesso'),
(3, 'VPN Corporativa', 'c.andrade', '45.134.26.91', '2025-11-14 23:05:49', 'SSL-VPN', 'Bloqueado'),
(4, 'ERP AgroTech', 'financeiro02', '10.40.12.9', '2025-11-15 14:20:00', 'HTTPS', 'Sucesso'),
(5, 'Rede SCADA', 'operador_remoto', '91.214.124.18', '2025-11-16 03:51:12', 'RDP', 'Sucesso'),
(6, 'Painel E-commerce', 'admin_loja', '177.84.210.19', '2025-11-17 16:11:30', 'HTTPS', 'Falha'),
(7, 'Moodle Acadêmico', 'prof.renata', '189.6.44.102', '2025-11-18 11:02:18', 'HTTPS', 'Sucesso'),
(8, 'Servidor de Arquivos', 'estagiario_obra', '10.80.4.35', '2025-11-19 17:38:44', 'SMB', 'Bloqueado'),
(9, 'API Gateway VeloPay', 'token_parceiro_09', '198.51.100.77', '2025-11-20 08:19:55', 'API REST', 'Falha'),
(10, 'Servidor PACS', 'rad.claudia', '10.100.9.12', '2025-11-21 13:27:09', 'DICOM', 'Sucesso'),
(1, 'Banco Transacional', 'dba_backup', '10.10.2.99', '2025-11-22 04:00:03', 'MySQL', 'Bloqueado');

-- alertas gerados pelo SIEM e sensores
INSERT INTO Alerta (id_acesso, descricao, status, data_hora, tipo, severidade) VALUES
(2, 'Login SSH bem-sucedido após 48 tentativas falhas de IP externo listado em feed Tor', 'Convertido', '2025-11-10 02:17:00', 'Força Bruta e Acesso Indevido', 'Crítica'),
(3, 'Criptografia em massa de arquivos e criação de nota de resgate detectada no servidor de prontuário', 'Convertido', '2025-11-12 09:48:30', 'Ransomware', 'Crítica'),
(4, 'Exploração suspeita de endpoint SSL-VPN compatível com assinatura CVE-2024-21762', 'Convertido', '2025-11-14 23:08:15', 'Exploração de Vulnerabilidade', 'Alta'),
(5, 'Consultas anômalas em massa no módulo fiscal do ERP fora do perfil do usuário', 'Convertido', '2025-11-15 14:35:00', 'Exfiltração de Dados', 'Alta'),
(6, 'Sessão RDP estabelecida de IP estrangeiro diretamente na sub-rede de automação SCADA', 'Convertido', '2025-11-16 03:53:40', 'Intrusão em Rede OT', 'Crítica'),
(7, 'Sequência de payloads de SQL Injection bloqueados e parcialmente respondidos no portal web', 'Convertido', '2025-11-17 16:15:10', 'Ataque Web / SQLi', 'Alta'),
(8, 'Pico de requisições HTTP direcionadas à página de login do Moodle', 'Resolvido', '2025-11-18 11:10:00', 'Varredura / DoS', 'Média'),
(9, 'Execução bloqueada de script PowerShell ofuscado em estação da engenharia', 'Resolvido', '2025-11-19 17:40:20', 'Execução Suspeita', 'Média'),
(10, 'Taxa elevada de erros 401/403 sugerindo enumeração de chaves de API no gateway VeloPay', 'Novo', '2025-11-20 08:25:00', 'Abuso de API', 'Alta'),
(11, 'Tráfego DNS com subdomínios longos codificados saindo do servidor PACS', 'Em Triagem', '2025-11-21 13:45:12', 'DNS Tunneling', 'Crítica'),
(12, 'Tentativa de dump de tabelas de clientes a partir de host não autorizado', 'Novo', '2025-11-22 04:02:30', 'Acesso Anômalo a Banco', 'Alta'),
(NULL, 'Detecção de domínio recém-criado imitando portal institucional em campanha de phishing', 'Em Triagem', '2025-11-23 10:12:00', 'Phishing / Brand Abuse', 'Média'),
(NULL, 'Alerta de varredura de portas internas gerada por scanner de vulnerabilidades agendado', 'Falso Positivo', '2025-11-24 01:30:00', 'Port Scan', 'Baixa');

-- incidentes (triggers escalam automaticamente severidade Critica e registram historico)
INSERT INTO Incidente (id_organizacao, id_alerta, id_equipe_responsavel, titulo, descricao, status, severidade, data_abertura) VALUES
(1, 1, 2, 'Acesso SSH não autorizado no servidor Core PIX', 'Conta de serviço comprometida após ataque de força bruta originado de nó de saída Tor.', 'Aberto', 'Crítica', '2025-11-10 02:25:00'),
(2, 2, 2, 'Infecção por ransomware no servidor de prontuário', 'Detecção de criptografia rápida em compartilhamentos do PEP com impacto assistencial.', 'Em Investigação', 'Crítica', '2025-11-12 09:55:00'),
(3, 3, 2, 'Tentativa de exploração crítica no gateway VPN', 'Múltiplas requisições malformadas no portal SSL-VPN indicando exploração de CVE conhecida.', 'Em Investigação', 'Alta', '2025-11-14 23:20:00'),
(4, 4, 2, 'Suspeita de exfiltração de relatórios fiscais do ERP', 'Usuário do setor financeiro realizou exportação incomum de 14 GB de registros em horário atípico.', 'Contido', 'Alta', '2025-11-15 15:00:00'),
(5, 5, 2, 'Intrusão remota na sub-rede SCADA da subestação 03', 'Acesso RDP indevido detectado em ativo industrial crítico; isolamento imediato acionado.', 'Aberto', 'Crítica', '2025-11-16 04:05:00'),
(6, 6, 3, 'Ataque de SQL Injection no portal de e-commerce', 'WAF sinalizou tentativas de extração de esquema do banco através do parâmetro de busca.', 'Em Investigação', 'Alta', '2025-11-17 16:30:00'),
(7, 7, 1, 'Indisponibilidade parcial no Moodle por rajada HTTP', 'Sobrecarga temporária de conexões simultâneas na página de autenticação do ambiente acadêmico.', 'Contido', 'Média', '2025-11-18 11:25:00'),
(8, 8, 2, 'Tentativa de execução de macro maliciosa na engenharia', 'EDR bloqueou script PowerShell disparado a partir de anexo recebido por e-mail.', 'Contido', 'Média', '2025-11-19 17:55:00'),
(9, NULL, 3, 'Exposição acidental de bucket de homologação', 'Auditoria de postura em nuvem identificou bucket com logs de teste sem restrição pública.', 'Aberto', 'Alta', '2025-11-21 09:10:00'),
(10, NULL, 1, 'Falha na rotação de certificados TLS do portal de exames', 'Certificado próximo do vencimento gerou alertas de validação nos terminais internos.', 'Aberto', 'Baixa', '2025-11-22 15:40:00');

-- encerramento formal de dois incidentes usando a procedure
CALL sp_encerrar_incidente(7, 4, 'Aplicado rate limiting no balanceador e regras de cache para mitigar picos de login.');
CALL sp_encerrar_incidente(8, 5, 'Reforçadas políticas de bloqueio de macros via GPO e realizado treinamento com a equipe de engenharia.');

-- evidencias binarias com hash SHA-256 correspondente
INSERT INTO Evidencia (id_incidente, id_analista, descricao, nome_arquivo, tipo_mime, hash_arquivo, arquivo_binario, data_coleta) VALUES
(1, 9, 'Captura de tela do painel SIEM exibindo sequência de falhas e login SSH', 'captura_siem_pix.png', 'image/png', '9d2c3b617b15dbe788d6da18b4978df352d9019a86eb8583afce7ccf50bce31d', UNHEX('89504e470d0a1a0a0000000d4948445200000040000000240802000000b66eabc50000005349444154789cedcf410900300cc0c0aaa97f411333117b1c8340045ce6ec7edd7041035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d6841035af0d805183e68973d80c9de0000000049454e44ae426082'), '2025-11-10 02:40:00'),
(1, 9, 'Relatório de análise dos logs de autenticação SSH e bloqueio de IP no firewall', 'analise_logs_ssh.pdf', 'application/pdf', 'de4e07e968f08e29d9561e421dec53c08f11e44f76383229d98b27c21b81a61b', UNHEX('255044462d312e340a312030206f626a0a3c3c202f54797065202f436174616c6f67202f5061676573203220302052203e3e0a656e646f626a0a322030206f626a0a3c3c202f54797065202f5061676573202f4b696473205b33203020525d202f436f756e742031203e3e0a656e646f626a0a332030206f626a0a3c3c202f54797065202f50616765202f506172656e74203220302052202f4d65646961426f78205b30203020343030203138305d202f436f6e74656e7473203420302052202f5265736f7572636573203c3c202f466f6e74203c3c202f4631203520302052203e3e203e3e203e3e0a656e646f626a0a342030206f626a0a3c3c202f4c656e677468203634203e3e0a73747265616d0a4254202f4631203132205466203430203132302054642028416e616c697365206465204c6f677320535348206520426c6f717565696f2049502920546a2045540a656e6473747265616d0a656e646f626a0a352030206f626a0a3c3c202f54797065202f466f6e74202f53756274797065202f5479706531202f42617365466f6e74202f48656c766574696361203e3e0a656e646f626a0a787265660a3020360a303030303030303030302036353533352066200a30303030303030303039203030303030206e200a30303030303030303538203030303030206e200a30303030303030313135203030303030206e200a30303030303030323431203030303030206e200a30303030303030333535203030303030206e200a747261696c65720a3c3c202f53697a652036202f526f6f74203120302052203e3e0a7374617274787265660a3432350a2525454f460a'), '2025-11-10 03:15:00'),
(2, 10, 'Laudo preliminar de contenção e isolamento do servidor de prontuário', 'laudo_isolamento_ransomware.pdf', 'application/pdf', '1f852cdf2603c11923513470d65e964cd656755cfa8a7399112afbcc08904e74', UNHEX('255044462d312e340a312030206f626a0a3c3c202f54797065202f436174616c6f67202f5061676573203220302052203e3e0a656e646f626a0a322030206f626a0a3c3c202f54797065202f5061676573202f4b696473205b33203020525d202f436f756e742031203e3e0a656e646f626a0a332030206f626a0a3c3c202f54797065202f50616765202f506172656e74203220302052202f4d65646961426f78205b30203020343030203138305d202f436f6e74656e7473203420302052202f5265736f7572636573203c3c202f466f6e74203c3c202f4631203520302052203e3e203e3e203e3e0a656e646f626a0a342030206f626a0a3c3c202f4c656e677468203633203e3e0a73747265616d0a4254202f46312031322054662034302031323020546420284c6175646f2064652049736f6c616d656e746f202d2052616e736f6d776172652920546a2045540a656e6473747265616d0a656e646f626a0a352030206f626a0a3c3c202f54797065202f466f6e74202f53756274797065202f5479706531202f42617365466f6e74202f48656c766574696361203e3e0a656e646f626a0a787265660a3020360a303030303030303030302036353533352066200a30303030303030303039203030303030206e200a30303030303030303538203030303030206e200a30303030303030313135203030303030206e200a30303030303030323431203030303030206e200a30303030303030333534203030303030206e200a747261696c65720a3c3c202f53697a652036202f526f6f74203120302052203e3e0a7374617274787265660a3432340a2525454f460a'), '2025-11-12 10:30:00'),
(2, 9, 'Print da árvore de processos maliciosos capturada pelo agente EDR', 'arvore_processos_edr.png', 'image/png', 'fa0c8d0cacd0c8111da2fb535bf40d329635dcceb7030bb77f882f063ad3869d', UNHEX('89504e470d0a1a0a0000000d4948445200000040000000240802000000b66eabc50000005449444154789cedcf410d002010c0b0138040fc3f5181081e0dc99209e8e6ecf575c3050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d68c163179c4bbea6b701bfb60000000049454e44ae426082'), '2025-11-12 10:45:00'),
(3, 5, 'Relatório de captura de pacotes e regras IPS acionadas no firewall', 'relatorio_captura_firewall.pdf', 'application/pdf', '1609a4e5ae7c5b03eabf02aa6234917a3719c20983929656e61b18e6e49c4480', UNHEX('255044462d312e340a312030206f626a0a3c3c202f54797065202f436174616c6f67202f5061676573203220302052203e3e0a656e646f626a0a322030206f626a0a3c3c202f54797065202f5061676573202f4b696473205b33203020525d202f436f756e742031203e3e0a656e646f626a0a332030206f626a0a3c3c202f54797065202f50616765202f506172656e74203220302052202f4d65646961426f78205b30203020343030203138305d202f436f6e74656e7473203420302052202f5265736f7572636573203c3c202f466f6e74203c3c202f4631203520302052203e3e203e3e203e3e0a656e646f626a0a342030206f626a0a3c3c202f4c656e677468203731203e3e0a73747265616d0a4254202f463120313220546620343020313230205464202852656c61746f72696f20466f72656e736520534f43202d2043617074757261204669726577616c6c2920546a2045540a656e6473747265616d0a656e646f626a0a352030206f626a0a3c3c202f54797065202f466f6e74202f53756274797065202f5479706531202f42617365466f6e74202f48656c766574696361203e3e0a656e646f626a0a787265660a3020360a303030303030303030302036353533352066200a30303030303030303039203030303030206e200a30303030303030303538203030303030206e200a30303030303030313135203030303030206e200a30303030303030323431203030303030206e200a30303030303030333632203030303030206e200a747261696c65720a3c3c202f53697a652036202f526f6f74203120302052203e3e0a7374617274787265660a3433320a2525454f460a'), '2025-11-15 00:05:00'),
(4, 4, 'Auditoria das credenciais e sessões ativas no ERP AgroTech', 'auditoria_credenciais_erp.pdf', 'application/pdf', '602955c468a18a2b3eef0eb1cfab4691864027fe0ea67f79ab1fe05ceaeb90d2', UNHEX('255044462d312e340a312030206f626a0a3c3c202f54797065202f436174616c6f67202f5061676573203220302052203e3e0a656e646f626a0a322030206f626a0a3c3c202f54797065202f5061676573202f4b696473205b33203020525d202f436f756e742031203e3e0a656e646f626a0a332030206f626a0a3c3c202f54797065202f50616765202f506172656e74203220302052202f4d65646961426f78205b30203020343030203138305d202f436f6e74656e7473203420302052202f5265736f7572636573203c3c202f466f6e74203c3c202f4631203520302052203e3e203e3e203e3e0a656e646f626a0a342030206f626a0a3c3c202f4c656e677468203639203e3e0a73747265616d0a4254202f463120313220546620343020313230205464202841756469746f7269612064652043726564656e636961697320436f6d70726f6d6574696461732920546a2045540a656e6473747265616d0a656e646f626a0a352030206f626a0a3c3c202f54797065202f466f6e74202f53756274797065202f5479706531202f42617365466f6e74202f48656c766574696361203e3e0a656e646f626a0a787265660a3020360a303030303030303030302036353533352066200a30303030303030303039203030303030206e200a30303030303030303538203030303030206e200a30303030303030313135203030303030206e200a30303030303030323431203030303030206e200a30303030303030333630203030303030206e200a747261696c65720a3c3c202f53697a652036202f526f6f74203120302052203e3e0a7374617274787265660a3433300a2525454f460a'), '2025-11-15 16:20:00'),
(5, 10, 'Registro visual do tráfego RDP anômalo na topologia SCADA', 'topologia_trafego_scada.png', 'image/png', '20681c74b6a871682fb744095938db64e300b7e2c553fef3075ea48d90c5f2b1', UNHEX('89504e470d0a1a0a0000000d4948445200000040000000240802000000b66eabc50000005449444154789cedcf410d002010c0b073c0130ff81788081e0dc99209e866edf375c3050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d68c1631704b8d01f3cb319cc0000000049454e44ae426082'), '2025-11-16 04:30:00'),
(5, 9, 'Relatório de correlação de proxy e tentativas de DNS tunneling associadas', 'evidencia_dns_proxy.pdf', 'application/pdf', 'efb6bbae0b5f6c5e795c407f0e6025ba57d36bac0933d16ee7e21e08e1e0ddf1', UNHEX('255044462d312e340a312030206f626a0a3c3c202f54797065202f436174616c6f67202f5061676573203220302052203e3e0a656e646f626a0a322030206f626a0a3c3c202f54797065202f5061676573202f4b696473205b33203020525d202f436f756e742031203e3e0a656e646f626a0a332030206f626a0a3c3c202f54797065202f50616765202f506172656e74203220302052202f4d65646961426f78205b30203020343030203138305d202f436f6e74656e7473203420302052202f5265736f7572636573203c3c202f466f6e74203c3c202f4631203520302052203e3e203e3e203e3e0a656e646f626a0a342030206f626a0a3c3c202f4c656e677468203632203e3e0a73747265616d0a4254202f463120313220546620343020313230205464202845766964656e63696120444e532054756e6e656c696e67202d2050726f78792920546a2045540a656e6473747265616d0a656e646f626a0a352030206f626a0a3c3c202f54797065202f466f6e74202f53756274797065202f5479706531202f42617365466f6e74202f48656c766574696361203e3e0a656e646f626a0a787265660a3020360a303030303030303030302036353533352066200a30303030303030303039203030303030206e200a30303030303030303538203030303030206e200a30303030303030313135203030303030206e200a30303030303030323431203030303030206e200a30303030303030333533203030303030206e200a747261696c65720a3c3c202f53697a652036202f526f6f74203120302052203e3e0a7374617274787265660a3432330a2525454f460a'), '2025-11-16 05:10:00'),
(6, 8, 'Sumário executivo dos payloads SQLi interceptados no WAF', 'sumario_incidente_web.pdf', 'application/pdf', '409e1984a1d0fd170a3976bd82f657f1b0b768d973e91634ba79a594d9a09987', UNHEX('255044462d312e340a312030206f626a0a3c3c202f54797065202f436174616c6f67202f5061676573203220302052203e3e0a656e646f626a0a322030206f626a0a3c3c202f54797065202f5061676573202f4b696473205b33203020525d202f436f756e742031203e3e0a656e646f626a0a332030206f626a0a3c3c202f54797065202f50616765202f506172656e74203220302052202f4d65646961426f78205b30203020343030203138305d202f436f6e74656e7473203420302052202f5265736f7572636573203c3c202f466f6e74203c3c202f4631203520302052203e3e203e3e203e3e0a656e646f626a0a342030206f626a0a3c3c202f4c656e677468203634203e3e0a73747265616d0a4254202f463120313220546620343020313230205464202853756d6172696f2045786563757469766f202d20496e636964656e7465205765622920546a2045540a656e6473747265616d0a656e646f626a0a352030206f626a0a3c3c202f54797065202f466f6e74202f53756274797065202f5479706531202f42617365466f6e74202f48656c766574696361203e3e0a656e646f626a0a787265660a3020360a303030303030303030302036353533352066200a30303030303030303039203030303030206e200a30303030303030303538203030303030206e200a30303030303030313135203030303030206e200a30303030303030323431203030303030206e200a30303030303030333535203030303030206e200a747261696c65720a3c3c202f53697a652036202f526f6f74203120302052203e3e0a7374617274787265660a3432350a2525454f460a'), '2025-11-17 17:15:00'),
(6, 8, 'Captura das regras WAF aplicadas em modo bloqueio no portal', 'regras_waf_ecommerce.png', 'image/png', '491228d3ebf8a90ceee524af06ee92750442a93c06d91b33645cf7bff63fa5f8', UNHEX('89504e470d0a1a0a0000000d4948445200000040000000240802000000b66eabc50000005349444154789cedcf5109002014c0c097c42c36b6a221fc3884c102dc66edf375c3050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d68c16317414c75880df7888d0000000049454e44ae426082'), '2025-11-17 17:30:00'),
(7, 4, 'Gráfico de métricas de requisições por segundo após mitigação no balanceador', 'metricas_mitigacao_moodle.png', 'image/png', '5f342906e04690d0e1cc6ea6ba1adfb187eec74f2ed877999a723e36b91ec198', UNHEX('89504e470d0a1a0a0000000d4948445200000040000000240802000000b66eabc50000005349444154789cedcf5109002014c0c097c250d6b4a821fc3884c102dc669dfd75c3050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d68c16317eadf1b88615cbf6e0000000049454e44ae426082'), '2025-11-18 12:15:00'),
(9, 7, 'Evidência de revisão de políticas IAM e remoção de acesso público do bucket', 'revisao_bucket_velopay.png', 'image/png', '491228d3ebf8a90ceee524af06ee92750442a93c06d91b33645cf7bff63fa5f8', UNHEX('89504e470d0a1a0a0000000d4948445200000040000000240802000000b66eabc50000005349444154789cedcf5109002014c0c097c42c36b6a221fc3884c102dc66edf375c3050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d6841035ad0801634a0050d68c16317414c75880df7888d0000000049454e44ae426082'), '2025-11-21 10:05:00');

-- acoes de resposta executadas
INSERT INTO Acao_Resposta (id_incidente, id_analista, tipo, descricao, data_hora, resultado) VALUES
(1, 9, 'Bloqueio de IP', 'Bloqueado endereço 185.220.101.44 no firewall de borda e revogadas chaves SSH da conta svc_deploy.', '2025-11-10 02:35:00', 'Concluída com sucesso'),
(1, 5, 'Rotação de Credenciais', 'Forçada troca de credenciais de serviço e habilitado MFA para acessos administrativos.', '2025-11-10 03:20:00', 'Concluída com sucesso'),
(2, 10, 'Isolamento de Host', 'Isolado o servidor srv-prontuario-pep da VLAN hospitalar via console do EDR.', '2025-11-12 10:02:00', 'Host isolado'),
(2, 9, 'Coleta Forense', 'Gerada imagem de memória volátil e coletados artefatos do binário criptografador.', '2025-11-12 11:10:00', 'Em análise laboratorial'),
(3, 5, 'Mitigação de Perímetro', 'Aplicado patch emergencial no gateway VPN e encerradas sessões ativas suspeitas.', '2025-11-14 23:45:00', 'Patch aplicado'),
(4, 4, 'Revogação de Sessão', 'Bloqueada conta financeiro02 e auditados logs de download no proxy corporativo.', '2025-11-15 15:20:00', 'Conta suspensa'),
(5, 10, 'Isolamento de Rede OT', 'Desabilitado acesso remoto RDP à subestação 03 e acionada equipe de campo.', '2025-11-16 04:15:00', 'Segmento isolado'),
(5, 6, 'Monitoramento Reforçado', 'Criada regra customizada no SIEM para detectar movimentação lateral em hosts industriais.', '2025-11-16 05:30:00', 'Regra ativa'),
(6, 8, 'Ajuste de WAF', 'Ativadas assinaturas estritas anti-SQLi em modo bloqueio no portal FarmaBrasil.', '2025-11-17 16:50:00', 'Bloqueio ativo'),
(7, 4, 'Rate Limiting', 'Configurado limite de 30 requisições por minuto por IP na rota de login do Moodle.', '2025-11-18 11:45:00', 'Serviço estabilizado'),
(8, 5, 'Quarentena EDR', 'Removido documento malicioso das caixas de entrada e colocado hash em lista de bloqueio.', '2025-11-19 18:10:00', 'Ameaça neutralizada'),
(9, 7, 'Correção de Permissão Cloud', 'Removida política pública de leitura do bucket e ativada criptografia padrão KMS.', '2025-11-21 09:40:00', 'Acesso restringido');

-- associacao ativos e vulnerabilidades
INSERT INTO Ativo_Vulnerabilidade (id_ativo, id_vulnerabilidade, data_deteccao, status_correcao) VALUES
(1, 4, '2025-10-15', 'Mitigada'),
(1, 9, '2025-10-20', 'Corrigida'),
(2, 10, '2025-11-01', 'Pendente'),
(3, 1, '2025-11-02', 'Mitigada'),
(3, 3, '2025-11-05', 'Corrigida'),
(4, 8, '2025-11-08', 'Pendente'),
(5, 5, '2025-10-28', 'Mitigada'),
(6, 1, '2025-11-14', 'Corrigida'),
(6, 2, '2025-11-10', 'Pendente'),
(7, 7, '2025-11-03', 'Pendente'),
(8, 12, '2025-11-15', 'Pendente'),
(9, 11, '2025-11-12', 'Mitigada'),
(12, 6, '2025-11-18', 'Pendente'),
(13, 4, '2025-11-19', 'Pendente');

-- associacao incidentes e ativos afetados
INSERT INTO Incidente_Ativo (id_incidente, id_ativo) VALUES
(1, 1),
(1, 3),
(2, 4),
(2, 5),
(3, 6),
(4, 7),
(5, 8),
(6, 9),
(7, 10),
(8, 11),
(9, 12),
(10, 13),
(1, 2),
(5, 3);

-- associacao equipes participantes nas acoes
INSERT INTO Equipe_Acao (id_acao, id_equipe) VALUES
(1, 4),
(1, 2),
(2, 2),
(3, 4),
(4, 4),
(5, 2),
(6, 2),
(7, 4),
(8, 2),
(8, 1),
(9, 3),
(10, 2),
(11, 2),
(12, 3);
