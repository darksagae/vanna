-- Vanna Route Optimization System - Phase 1: Database Setup
-- Enable PostGIS and other required extensions for Uganda transport system

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "postgis_topology";
CREATE EXTENSION IF NOT EXISTS "pgrouting";

-- Create Vanna schema for clean separation
CREATE SCHEMA IF NOT EXISTS vanna;

-- Set search path to include vanna schema
SET search_path TO vanna, public;

