-- 智影AI助手 V3.0 初始数据库架构
-- 创建时间: 2025-01-03
-- 描述: 创建访客、用户、任务、文件等核心表结构

-- 启用必要的扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 创建访客表（支持免登录用户）
CREATE TABLE IF NOT EXISTS visitors (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    visitor_id VARCHAR(64) UNIQUE NOT NULL,
    ip_address INET,
    device_fingerprint JSONB,
    first_visit TIMESTAMPTZ DEFAULT NOW(),
    last_visit TIMESTAMPTZ DEFAULT NOW(),
    total_usage INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建用户表（注册用户）
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    display_name VARCHAR(100),
    avatar_url TEXT,
    subscription_tier VARCHAR(20) DEFAULT 'free' CHECK (subscription_tier IN ('free', 'basic', 'professional', 'enterprise')),
    subscription_expires_at TIMESTAMPTZ,
    email_verified BOOLEAN DEFAULT FALSE,
    phone VARCHAR(20),
    phone_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建每日额度表
CREATE TABLE IF NOT EXISTS daily_quotas (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    visitor_id VARCHAR(64) REFERENCES visitors(visitor_id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    date DATE DEFAULT CURRENT_DATE,
    used_count INTEGER DEFAULT 0,
    quota_limit INTEGER DEFAULT 10,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_visitor_date UNIQUE(visitor_id, date),
    CONSTRAINT unique_user_date UNIQUE(user_id, date),
    CONSTRAINT check_one_identity CHECK (
        (visitor_id IS NOT NULL AND user_id IS NULL) OR 
        (visitor_id IS NULL AND user_id IS NOT NULL)
    )
);

-- 创建处理任务表
CREATE TABLE IF NOT EXISTS processing_tasks (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    visitor_id VARCHAR(64) REFERENCES visitors(visitor_id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    task_type VARCHAR(50) NOT NULL CHECK (task_type IN ('translate', 'watermark', 'text-edit', 'ai-edit')),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    input_file_url TEXT NOT NULL,
    output_file_url TEXT,
    settings JSONB,
    error_message TEXT,
    processing_time INTEGER, -- 处理时间（秒）
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT check_one_identity CHECK (
        (visitor_id IS NOT NULL AND user_id IS NULL) OR 
        (visitor_id IS NULL AND user_id IS NOT NULL)
    )
);

-- 创建临时文件表
CREATE TABLE IF NOT EXISTS temp_files (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    file_key TEXT UNIQUE NOT NULL,
    original_name TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    visitor_id VARCHAR(64) REFERENCES visitors(visitor_id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    download_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT check_one_identity CHECK (
        (visitor_id IS NOT NULL AND user_id IS NULL) OR 
        (visitor_id IS NULL AND user_id IS NOT NULL)
    )
);

-- 创建用户会话表（可选，用于更精细的会话管理）
CREATE TABLE IF NOT EXISTS user_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    refresh_token VARCHAR(255) UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    ip_address INET,
    user_agent TEXT
);

-- 创建系统配置表
CREATE TABLE IF NOT EXISTS system_configs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    config_key VARCHAR(100) UNIQUE NOT NULL,
    config_value JSONB NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引以提高查询性能

-- 访客表索引
CREATE INDEX IF NOT EXISTS idx_visitors_visitor_id ON visitors(visitor_id);
CREATE INDEX IF NOT EXISTS idx_visitors_ip_address ON visitors(ip_address);
CREATE INDEX IF NOT EXISTS idx_visitors_last_visit ON visitors(last_visit);

-- 用户表索引
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_subscription ON users(subscription_tier);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- 每日额度表索引
CREATE INDEX IF NOT EXISTS idx_daily_quotas_visitor_date ON daily_quotas(visitor_id, date);
CREATE INDEX IF NOT EXISTS idx_daily_quotas_user_date ON daily_quotas(user_id, date);
CREATE INDEX IF NOT EXISTS idx_daily_quotas_date ON daily_quotas(date);

-- 处理任务表索引
CREATE INDEX IF NOT EXISTS idx_processing_tasks_visitor ON processing_tasks(visitor_id);
CREATE INDEX IF NOT EXISTS idx_processing_tasks_user ON processing_tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_processing_tasks_status ON processing_tasks(status);
CREATE INDEX IF NOT EXISTS idx_processing_tasks_type ON processing_tasks(task_type);
CREATE INDEX IF NOT EXISTS idx_processing_tasks_created_at ON processing_tasks(created_at);

-- 临时文件表索引
CREATE INDEX IF NOT EXISTS idx_temp_files_expires ON temp_files(expires_at);
CREATE INDEX IF NOT EXISTS idx_temp_files_visitor ON temp_files(visitor_id);
CREATE INDEX IF NOT EXISTS idx_temp_files_user ON temp_files(user_id);
CREATE INDEX IF NOT EXISTS idx_temp_files_file_key ON temp_files(file_key);

-- 用户会话表索引
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expires ON user_sessions(expires_at);

-- 系统配置表索引
CREATE INDEX IF NOT EXISTS idx_system_configs_key ON system_configs(config_key);