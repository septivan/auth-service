-- migration: create auth schema, users and token_blacklist tables
-- Ensure UUID generation function is available (pgcrypto)
-- CREATE DATABASE auth_db;
-- psql -h localhost -U postgres -d auth_db -f migrations/001_init_auth.sql

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE SCHEMA IF NOT EXISTS auth;

CREATE TABLE IF NOT EXISTS auth.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  role VARCHAR(20) NOT NULL DEFAULT 'EMPLOYEE',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS auth.token_blacklist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_jti VARCHAR(512),
  user_id UUID,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NULL
);

CREATE INDEX IF NOT EXISTS idx_token_blacklist_jti ON auth.token_blacklist (token_jti);
CREATE INDEX IF NOT EXISTS idx_token_blacklist_user ON auth.token_blacklist (user_id);

INSERT INTO AUTH.USERS(EMPLOYEE_ID, EMAIL, PASSWORD_HASH, ROLE, ACTIVE)
VALUES ('fdbce858-4e92-4395-9a3e-0b36c96481b6', 'apoy@gmail.com', '$2b$10$Z38Rx7QQn/MUV/98xgM/F.99ZcH3zzk3bSwg4d9/6LJFSERUWItbm' ,'ADMIN', 'TRUE');