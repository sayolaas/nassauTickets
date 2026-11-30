-- Banco do Sistema de Atendimento do Laboratório (MySQL 8.0)
CREATE DATABASE IF NOT EXISTS laboratorio CHARACTER SET utf8mb4;
USE laboratorio;

-- Atendentes. Só um deles pode ser também gestor.
CREATE TABLE usuarios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  login       VARCHAR(50)  NOT NULL UNIQUE,
  senha_hash  VARCHAR(200) NOT NULL,          -- nunca guardamos a senha em texto puro
  gestor      BOOLEAN NOT NULL DEFAULT FALSE,
  -- Truque: vale 1 para o gestor e NULL para os demais. Como é UNIQUE, só existe um 1.
  gestor_unico TINYINT GENERATED ALWAYS AS (IF(gestor, 1, NULL)) STORED UNIQUE
);

CREATE TABLE guiches (
  id      INT AUTO_INCREMENT PRIMARY KEY,
  numero  INT NOT NULL UNIQUE
);

-- Senhas. O cliente é anônimo: nenhum dado pessoal dele é guardado (LGPD).
CREATE TABLE senhas (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  numero      VARCHAR(15) NOT NULL UNIQUE,    -- exemplo: 261127-SP001
  tipo        ENUM('SP','SE','SG') NOT NULL,
  data        DATE NOT NULL,
  sequencia   SMALLINT NOT NULL,
  estado      ENUM('EMITIDA','AGUARDANDO','CHAMADA','CHAMADA_NOVAMENTE',
                   'EM_ATENDIMENTO','ATENDIDA','NAO_COMPARECEU','DESCARTADA') NOT NULL,
  emitida_em  DATETIME(3) NOT NULL,
  chamada1_em DATETIME(3) NULL,
  chamada2_em DATETIME(3) NULL,
  inicio_em   DATETIME(3) NULL,
  fim_em      DATETIME(3) NULL,
  usuario_id  INT NULL,
  guiche_id   INT NULL,
  UNIQUE (data, tipo, sequencia),
  INDEX idx_fila (data, estado, tipo, sequencia),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (guiche_id)  REFERENCES guiches(id)
);

-- Tabela com UMA linha. Ela funciona como "cadeado" da fila (ver servicos.js).
CREATE TABLE controle (
  id           TINYINT PRIMARY KEY,
  ultimo_tipo  ENUM('SP','SE','SG') NULL,
  ultima_data  DATE NULL
);

INSERT INTO controle (id) VALUES (1);
INSERT INTO guiches (numero) VALUES (1), (2), (3);
