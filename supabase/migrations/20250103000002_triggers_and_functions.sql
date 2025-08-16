-- 智影AI助手 V3.0 触发器和函数
-- 创建时间: 2025-01-03
-- 描述: 创建自动更新时间戳、清理过期文件等触发器和函数

-- 创建更新时间戳的函数
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为所有需要的表添加更新时间戳触发器
CREATE TRIGGER update_visitors_updated_at 
    BEFORE UPDATE ON visitors 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_daily_quotas_updated_at 
    BEFORE UPDATE ON daily_quotas 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_processing_tasks_updated_at 
    BEFORE UPDATE ON processing_tasks 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_sessions_updated_at 
    BEFORE UPDATE ON user_sessions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_configs_updated_at 
    BEFORE UPDATE ON system_configs 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 创建清理过期文件的函数
CREATE OR REPLACE FUNCTION cleanup_expired_files()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    -- 删除过期的临时文件记录
    DELETE FROM temp_files 
    WHERE expires_at < NOW();
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    -- 记录清理日志
    INSERT INTO system_configs (config_key, config_value, description)
    VALUES (
        'last_cleanup_' || to_char(NOW(), 'YYYY_MM_DD'),
        jsonb_build_object(
            'timestamp', NOW(),
            'deleted_files', deleted_count
        ),
        'Daily file cleanup log'
    )
    ON CONFLICT (config_key) 
    DO UPDATE SET 
        config_value = EXCLUDED.config_value,
        updated_at = NOW();
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- 创建获取用户额度信息的函数
CREATE OR REPLACE FUNCTION get_user_quota_info(
    p_visitor_id VARCHAR(64) DEFAULT NULL,
    p_user_id UUID DEFAULT NULL
)
RETURNS TABLE(
    daily_limit INTEGER,
    daily_used INTEGER,
    remaining INTEGER,
    reset_time TIMESTAMPTZ,
    subscription_tier TEXT
) AS $$
DECLARE
    v_subscription_tier TEXT := 'free';
    v_daily_limit INTEGER := 10;
    v_daily_used INTEGER := 0;
    v_reset_time TIMESTAMPTZ;
BEGIN
    -- 计算今日重置时间（明天0点）
    v_reset_time := date_trunc('day', NOW() + INTERVAL '1 day');
    
    -- 如果是注册用户，获取订阅信息
    IF p_user_id IS NOT NULL THEN
        SELECT u.subscription_tier INTO v_subscription_tier
        FROM users u
        WHERE u.id = p_user_id;
        
        -- 根据订阅层级设置额度
        CASE v_subscription_tier
            WHEN 'basic' THEN v_daily_limit := 100;
            WHEN 'professional' THEN v_daily_limit := 500;
            WHEN 'enterprise' THEN v_daily_limit := -1; -- 无限制
            ELSE v_daily_limit := 20; -- 注册用户默认20次
        END CASE;
        
        -- 获取今日使用量
        SELECT COALESCE(dq.used_count, 0) INTO v_daily_used
        FROM daily_quotas dq
        WHERE dq.user_id = p_user_id 
        AND dq.date = CURRENT_DATE;
        
    ELSIF p_visitor_id IS NOT NULL THEN
        -- 访客用户，默认10次
        v_subscription_tier := 'free';
        v_daily_limit := 10;
        
        -- 获取今日使用量
        SELECT COALESCE(dq.used_count, 0) INTO v_daily_used
        FROM daily_quotas dq
        WHERE dq.visitor_id = p_visitor_id 
        AND dq.date = CURRENT_DATE;
    END IF;
    
    -- 返回结果
    RETURN QUERY SELECT 
        v_daily_limit as daily_limit,
        v_daily_used as daily_used,
        CASE 
            WHEN v_daily_limit = -1 THEN -1 -- 无限制
            ELSE GREATEST(0, v_daily_limit - v_daily_used)
        END as remaining,
        v_reset_time as reset_time,
        v_subscription_tier as subscription_tier;
END;
$$ LANGUAGE plpgsql;

-- 创建消费额度的函数
CREATE OR REPLACE FUNCTION consume_quota(
    p_visitor_id VARCHAR(64) DEFAULT NULL,
    p_user_id UUID DEFAULT NULL,
    p_task_type TEXT DEFAULT 'unknown'
)
RETURNS BOOLEAN AS $$
DECLARE
    v_quota_info RECORD;
    v_can_consume BOOLEAN := FALSE;
BEGIN
    -- 获取当前额度信息
    SELECT * INTO v_quota_info 
    FROM get_user_quota_info(p_visitor_id, p_user_id);
    
    -- 检查是否可以消费
    IF v_quota_info.daily_limit = -1 OR v_quota_info.remaining > 0 THEN
        v_can_consume := TRUE;
        
        -- 更新或插入额度记录
        IF p_user_id IS NOT NULL THEN
            INSERT INTO daily_quotas (user_id, date, used_count, quota_limit)
            VALUES (p_user_id, CURRENT_DATE, 1, v_quota_info.daily_limit)
            ON CONFLICT (user_id, date)
            DO UPDATE SET 
                used_count = daily_quotas.used_count + 1,
                updated_at = NOW();
        ELSIF p_visitor_id IS NOT NULL THEN
            INSERT INTO daily_quotas (visitor_id, date, used_count, quota_limit)
            VALUES (p_visitor_id, CURRENT_DATE, 1, v_quota_info.daily_limit)
            ON CONFLICT (visitor_id, date)
            DO UPDATE SET 
                used_count = daily_quotas.used_count + 1,
                updated_at = NOW();
        END IF;
    END IF;
    
    RETURN v_can_consume;
END;
$$ LANGUAGE plpgsql;

-- 创建更新访客最后访问时间的函数
CREATE OR REPLACE FUNCTION update_visitor_last_visit(p_visitor_id VARCHAR(64))
RETURNS VOID AS $$
BEGIN
    UPDATE visitors 
    SET 
        last_visit = NOW(),
        total_usage = total_usage + 1,
        updated_at = NOW()
    WHERE visitor_id = p_visitor_id;
    
    -- 如果访客不存在，不做任何操作
    -- 访客记录应该在首次访问时创建
END;
$$ LANGUAGE plpgsql;

-- 创建获取任务统计信息的函数
CREATE OR REPLACE FUNCTION get_task_statistics(
    p_visitor_id VARCHAR(64) DEFAULT NULL,
    p_user_id UUID DEFAULT NULL,
    p_days INTEGER DEFAULT 30
)
RETURNS TABLE(
    total_tasks INTEGER,
    completed_tasks INTEGER,
    failed_tasks INTEGER,
    avg_processing_time NUMERIC,
    task_type_stats JSONB
) AS $$
DECLARE
    v_start_date TIMESTAMPTZ;
BEGIN
    v_start_date := NOW() - (p_days || ' days')::INTERVAL;
    
    RETURN QUERY
    WITH task_stats AS (
        SELECT 
            COUNT(*) as total,
            COUNT(*) FILTER (WHERE status = 'completed') as completed,
            COUNT(*) FILTER (WHERE status = 'failed') as failed,
            AVG(processing_time) FILTER (WHERE processing_time IS NOT NULL) as avg_time,
            jsonb_object_agg(
                task_type, 
                COUNT(*)
            ) as type_stats
        FROM processing_tasks pt
        WHERE pt.created_at >= v_start_date
        AND (
            (p_visitor_id IS NOT NULL AND pt.visitor_id = p_visitor_id) OR
            (p_user_id IS NOT NULL AND pt.user_id = p_user_id)
        )
        GROUP BY ()
    )
    SELECT 
        COALESCE(ts.total, 0)::INTEGER,
        COALESCE(ts.completed, 0)::INTEGER,
        COALESCE(ts.failed, 0)::INTEGER,
        COALESCE(ts.avg_time, 0)::NUMERIC,
        COALESCE(ts.type_stats, '{}'::JSONB)
    FROM task_stats ts;
END;
$$ LANGUAGE plpgsql;