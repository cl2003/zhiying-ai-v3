-- 智影AI助手 V3.0 行级安全策略
-- 创建时间: 2025-01-03
-- 描述: 设置数据访问权限和安全策略

-- 启用行级安全
ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_quotas ENABLE ROW LEVEL SECURITY;
ALTER TABLE processing_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE temp_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_configs ENABLE ROW LEVEL SECURITY;

-- 访客表策略
-- 访客只能查看和更新自己的记录
CREATE POLICY "Visitors can view own records" ON visitors
    FOR SELECT USING (
        visitor_id = current_setting('request.headers', true)::json->>'x-visitor-id'
    );

CREATE POLICY "Visitors can update own records" ON visitors
    FOR UPDATE USING (
        visitor_id = current_setting('request.headers', true)::json->>'x-visitor-id'
    );

-- 服务角色可以管理所有访客记录
CREATE POLICY "Service role can manage visitors" ON visitors
    FOR ALL USING (
        current_setting('role') = 'service_role'
    );

-- 用户表策略
-- 用户只能查看和更新自己的记录
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- 服务角色可以管理所有用户记录
CREATE POLICY "Service role can manage users" ON users
    FOR ALL USING (
        current_setting('role') = 'service_role'
    );

-- 每日额度表策略
-- 用户只能查看自己的额度记录
CREATE POLICY "Users can view own quota" ON daily_quotas
    FOR SELECT USING (
        (auth.uid() = user_id) OR 
        (visitor_id = current_setting('request.headers', true)::json->>'x-visitor-id')
    );

-- 服务角色可以管理所有额度记录
CREATE POLICY "Service role can manage quotas" ON daily_quotas
    FOR ALL USING (
        current_setting('role') = 'service_role'
    );

-- 处理任务表策略
-- 用户只能查看自己的任务
CREATE POLICY "Users can view own tasks" ON processing_tasks
    FOR SELECT USING (
        (auth.uid() = user_id) OR 
        (visitor_id = current_setting('request.headers', true)::json->>'x-visitor-id')
    );

-- 用户可以创建自己的任务
CREATE POLICY "Users can create own tasks" ON processing_tasks
    FOR INSERT WITH CHECK (
        (auth.uid() = user_id) OR 
        (visitor_id = current_setting('request.headers', true)::json->>'x-visitor-id')
    );

-- 服务角色可以管理所有任务
CREATE POLICY "Service role can manage tasks" ON processing_tasks
    FOR ALL USING (
        current_setting('role') = 'service_role'
    );

-- 临时文件表策略
-- 用户只能查看自己的文件
CREATE POLICY "Users can view own files" ON temp_files
    FOR SELECT USING (
        (auth.uid() = user_id) OR 
        (visitor_id = current_setting('request.headers', true)::json->>'x-visitor-id')
    );

-- 用户可以创建自己的文件记录
CREATE POLICY "Users can create own files" ON temp_files
    FOR INSERT WITH CHECK (
        (auth.uid() = user_id) OR 
        (visitor_id = current_setting('request.headers', true)::json->>'x-visitor-id')
    );

-- 服务角色可以管理所有文件
CREATE POLICY "Service role can manage files" ON temp_files
    FOR ALL USING (
        current_setting('role') = 'service_role'
    );

-- 用户会话表策略
-- 用户只能查看自己的会话
CREATE POLICY "Users can view own sessions" ON user_sessions
    FOR SELECT USING (auth.uid() = user_id);

-- 用户可以创建自己的会话
CREATE POLICY "Users can create own sessions" ON user_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 用户可以更新自己的会话
CREATE POLICY "Users can update own sessions" ON user_sessions
    FOR UPDATE USING (auth.uid() = user_id);

-- 用户可以删除自己的会话
CREATE POLICY "Users can delete own sessions" ON user_sessions
    FOR DELETE USING (auth.uid() = user_id);

-- 服务角色可以管理所有会话
CREATE POLICY "Service role can manage sessions" ON user_sessions
    FOR ALL USING (
        current_setting('role') = 'service_role'
    );

-- 系统配置表策略
-- 只有服务角色可以访问系统配置
CREATE POLICY "Only service role can access configs" ON system_configs
    FOR ALL USING (
        current_setting('role') = 'service_role'
    );

-- 创建安全函数，用于验证访客身份
CREATE OR REPLACE FUNCTION auth.visitor_id()
RETURNS TEXT AS $$
BEGIN
    RETURN current_setting('request.headers', true)::json->>'x-visitor-id';
EXCEPTION
    WHEN OTHERS THEN
        RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 创建安全函数，用于验证用户权限
CREATE OR REPLACE FUNCTION auth.has_permission(permission TEXT)
RETURNS BOOLEAN AS $$
DECLARE
    user_tier TEXT;
BEGIN
    -- 如果是服务角色，拥有所有权限
    IF current_setting('role') = 'service_role' THEN
        RETURN TRUE;
    END IF;
    
    -- 如果是认证用户，检查订阅层级
    IF auth.uid() IS NOT NULL THEN
        SELECT subscription_tier INTO user_tier
        FROM users
        WHERE id = auth.uid();
        
        -- 根据权限和订阅层级判断
        CASE permission
            WHEN 'basic_usage' THEN RETURN TRUE;
            WHEN 'advanced_features' THEN RETURN user_tier IN ('professional', 'enterprise');
            WHEN 'api_access' THEN RETURN user_tier = 'enterprise';
            ELSE RETURN FALSE;
        END CASE;
    END IF;
    
    -- 访客用户只有基础权限
    IF auth.visitor_id() IS NOT NULL THEN
        RETURN permission = 'basic_usage';
    END IF;
    
    RETURN FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 创建清理过期数据的定时任务函数
CREATE OR REPLACE FUNCTION schedule_cleanup_tasks()
RETURNS VOID AS $$
BEGIN
    -- 清理过期的临时文件
    PERFORM cleanup_expired_files();
    
    -- 清理过期的用户会话
    DELETE FROM user_sessions 
    WHERE expires_at < NOW();
    
    -- 清理30天前的每日额度记录
    DELETE FROM daily_quotas 
    WHERE date < CURRENT_DATE - INTERVAL '30 days';
    
    -- 清理90天前的已完成任务
    DELETE FROM processing_tasks 
    WHERE status IN ('completed', 'failed') 
    AND created_at < NOW() - INTERVAL '90 days';
    
    -- 更新系统配置记录清理时间
    INSERT INTO system_configs (config_key, config_value, description)
    VALUES (
        'last_scheduled_cleanup',
        jsonb_build_object('timestamp', NOW()),
        'Last scheduled cleanup execution'
    )
    ON CONFLICT (config_key) 
    DO UPDATE SET 
        config_value = EXCLUDED.config_value,
        updated_at = NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;