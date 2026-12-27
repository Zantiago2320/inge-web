
-- ================================================================
-- APP WEB DE SALUD, SUEÑO Y HABITOS
-- Archivo: database/initial-schema.sql
-- Motor: MySQL 8.0+
-- Esquema consolidado
-- ================================================================

CREATE DATABASE IF NOT EXISTS salud_habitos
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE salud_habitos;

-- ================================================================
-- 1. USERS: Usuarios y autenticacion
-- ================================================================

CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 2. USER_PROFILES: Perfil de usuario
-- ================================================================

CREATE TABLE IF NOT EXISTS user_profiles (
    user_id BIGINT NOT NULL,
    weight_kg DECIMAL(5,2) NULL,
    height_cm DECIMAL(5,2) NULL,
    activity_level VARCHAR(30) NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id),

    CONSTRAINT fk_user_profiles_user
        FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,

    CONSTRAINT chk_weight_positive
        CHECK (weight_kg IS NULL OR weight_kg > 0),

    CONSTRAINT chk_height_positive
        CHECK (height_cm IS NULL OR height_cm > 0)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 3. FOOD_OPTIONS: Catalogo de alimentos
-- ================================================================

CREATE TABLE IF NOT EXISTS food_options (
    id BIGINT NOT NULL AUTO_INCREMENT,
    food_group VARCHAR(40) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(300) NULL,
    PRIMARY KEY (id),
    KEY idx_food_options_group_name (food_group, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 4. DAILY_ENTRIES: Registros diarios
-- ================================================================

CREATE TABLE IF NOT EXISTS daily_entries (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    entry_date DATE NOT NULL,
    sleep_hours DOUBLE NOT NULL,
    water_glasses INT NOT NULL,
    mood VARCHAR(30) NULL,
    notes VARCHAR(1000) NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    CONSTRAINT uk_daily_entries_user_date
        UNIQUE (user_id, entry_date),

    KEY idx_daily_entries_date (entry_date),

    CONSTRAINT fk_daily_entries_user
        FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,

    CONSTRAINT chk_sleep_hours
        CHECK (sleep_hours >= 0 AND sleep_hours <= 24),

    CONSTRAINT chk_water_glasses
        CHECK (water_glasses >= 0)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 5. DAILY_ENTRY_FOODS: Relacion registros y alimentos
-- ================================================================

CREATE TABLE IF NOT EXISTS daily_entry_foods (
    daily_entry_id BIGINT NOT NULL,
    food_option_id BIGINT NOT NULL,

    PRIMARY KEY (daily_entry_id, food_option_id),

    CONSTRAINT fk_daily_entry_foods_entry
        FOREIGN KEY (daily_entry_id)
        REFERENCES daily_entries (id) ON DELETE CASCADE,

    CONSTRAINT fk_daily_entry_foods_food
        FOREIGN KEY (food_option_id)
        REFERENCES food_options (id) ON DELETE RESTRICT

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 6. EXERCISE_SESSIONS: Sesiones de ejercicio
-- ================================================================

CREATE TABLE IF NOT EXISTS exercise_sessions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    session_date DATE NOT NULL,
    activity_type VARCHAR(30) NOT NULL,
    activity_name VARCHAR(120) NOT NULL,
    duration_minutes INT NULL,
    intensity VARCHAR(20) NULL,
    notes VARCHAR(500) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    KEY idx_exercise_sessions_user_date (user_id, session_date),

    CONSTRAINT fk_exercise_sessions_user
        FOREIGN KEY (user_id)
        REFERENCES users (id) ON DELETE CASCADE,

    CONSTRAINT chk_duration_positive
        CHECK (duration_minutes IS NULL OR duration_minutes > 0)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 7. STRENGTH_EXERCISES: Detalle de ejercicios de fuerza
-- ================================================================

CREATE TABLE IF NOT EXISTS strength_exercises (
    id BIGINT NOT NULL AUTO_INCREMENT,
    session_id BIGINT NOT NULL,
    exercise_name VARCHAR(120) NOT NULL,
    sets_count INT NOT NULL,
    repetitions INT NOT NULL,
    weight_kg DECIMAL(6,2) NULL,

    PRIMARY KEY (id),

    CONSTRAINT fk_strength_exercises_session
        FOREIGN KEY (session_id)
        REFERENCES exercise_sessions (id) ON DELETE CASCADE,

    CONSTRAINT chk_sets_positive
        CHECK (sets_count > 0),

    CONSTRAINT chk_repetitions_positive
        CHECK (repetitions > 0),

    CONSTRAINT chk_strength_weight
        CHECK (weight_kg IS NULL OR weight_kg >= 0)

) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- CATALOGO INICIAL DE ALIMENTOS
-- Evita duplicar alimentos al ejecutar nuevamente el script
-- ================================================================

INSERT INTO food_options (food_group, name, description)

SELECT seed.food_group, seed.name, seed.description

FROM (
    SELECT
        'Proteína' AS food_group,
        'Huevo' AS name,
        'Una opción versátil para distintas comidas.' AS description

    UNION ALL SELECT
        'Proteína', 'Yogur natural',
        'Acompáñalo con fruta o avena.'

    UNION ALL SELECT
        'Verdura', 'Espinaca',
        'Fresca o cocida, según prefieras.'

    UNION ALL SELECT
        'Verdura', 'Zanahoria',
        'Puede incorporarse cruda o cocida.'

    UNION ALL SELECT
        'Fruta', 'Pera',
        'Fruta práctica para una colación.'

    UNION ALL SELECT
        'Fruta', 'Plátano',
        'Combina bien con yogur o avena.'

    UNION ALL SELECT
        'Cereales', 'Avena',
        'Aporta fibra y combina con fruta.'

    UNION ALL SELECT
        'Legumbres', 'Lentejas',
        'Puedes sumar lentejas a sopas o ensaladas.'

    UNION ALL SELECT
        'Fibra', 'Avena',
        'Una alternativa sencilla para sumar fibra.'

    UNION ALL SELECT
        'Fibra', 'Pera',
        'La fruta entera aporta fibra.'

    UNION ALL SELECT
        'Fibra', 'Lentejas',
        'Las legumbres son una fuente de fibra.'

) AS seed

WHERE NOT EXISTS (
    SELECT 1
    FROM food_options existing
    WHERE existing.food_group = seed.food_group
      AND existing.name = seed.name
);

-- ================================================================
-- FIN DEL ESQUEMA
-- ================================================================
