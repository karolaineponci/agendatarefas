-- AgendaTarefas - script de criação do banco
-- Uso: mysql -u USUARIO -p < backend/schema.sql

CREATE DATABASE IF NOT EXISTS agendatarefas
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE agendatarefas;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome VARCHAR(60) NOT NULL,
  cor VARCHAR(7) NOT NULL DEFAULT '#1976D2',
  PRIMARY KEY (id),
  UNIQUE KEY uq_categorias_nome (nome)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tarefas (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  titulo VARCHAR(120) NOT NULL,
  descricao TEXT NULL,
  prazo DATE NOT NULL,
  prioridade TINYINT UNSIGNED NOT NULL DEFAULT 2, -- 1 = Baixa, 2 = Média, 3 = Alta
  concluida BOOLEAN NOT NULL DEFAULT FALSE,
  categoria_id INT UNSIGNED NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_tarefas_categoria
    FOREIGN KEY (categoria_id) REFERENCES categorias (id)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;
