-- 智影AI助手 V3.0 初始数据
-- 创建时间: 2025-01-03
-- 描述: 插入系统初始配置和默认数据

-- 插入系统配置
INSERT INTO system_configs (config_key, config_value, description) VALUES
    (
        'app_settings',
        '{
            "name": "智影AI助手",
            "version": "3.0.0",
            "description": "永久免费的AI图像处理器",
            "tagline": "简单方便快捷质量好"
        }',
        '应用基本设置'
    ),
    (
        'quota_limits',
        '{
            "free": {"daily": 10, "file_size": 10485760, "batch_size": 1},
            "basic": {"daily": 100, "file_size": 20971520, "batch_size": 5},
            "professional": {"daily": 500, "file_size": 52428800, "batch_size": 10},
            "enterprise": {"daily": -1, "file_size": 104857600, "batch_size": 20}
        }',
        '各订阅层级的额度限制'
    ),
    (
        'supported_languages',
        '{
            "zh-CN": {"name": "Chinese", "nativeName": "中文（简体）", "flag": "🇨🇳", "direction": "ltr"},
            "en": {"name": "English", "nativeName": "English", "flag": "🇺🇸", "direction": "ltr"},
            "ja": {"name": "Japanese", "nativeName": "日本語", "flag": "🇯🇵", "direction": "ltr"},
            "ko": {"name": "Korean", "nativeName": "한국어", "flag": "🇰🇷", "direction": "ltr"},
            "es": {"name": "Spanish", "nativeName": "Español", "flag": "🇪🇸", "direction": "ltr"},
            "fr": {"name": "French", "nativeName": "Français", "flag": "🇫🇷", "direction": "ltr"},
            "de": {"name": "German", "nativeName": "Deutsch", "flag": "🇩🇪", "direction": "ltr"},
            "pt": {"name": "Portuguese", "nativeName": "Português", "flag": "🇵🇹", "direction": "ltr"},
            "ru": {"name": "Russian", "nativeName": "Русский", "flag": "🇷🇺", "direction": "ltr"},
            "ar": {"name": "Arabic", "nativeName": "العربية", "flag": "🇸🇦", "direction": "rtl"},
            "hi": {"name": "Hindi", "nativeName": "हिन्दी", "flag": "🇮🇳", "direction": "ltr"},
            "th": {"name": "Thai", "nativeName": "ไทย", "flag": "🇹🇭", "direction": "ltr"}
        }',
        '支持的语言列表'
    ),
    (
        'file_types',
        '{
            "images": ["image/jpeg", "image/png", "image/webp", "image/gif"],
            "documents": ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
            "all": ["image/jpeg", "image/png", "image/webp", "image/gif", "application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
        }',
        '支持的文件类型'
    ),
    (
        'task_types',
        '{
            "translate": {"name": "AI智能翻译", "description": "支持150+语言，保持原格式", "icon": "language"},
            "watermark": {"name": "AI去水印", "description": "智能识别各类水印，AI修复背景", "icon": "eraser"},
            "text-edit": {"name": "AI文字编辑", "description": "精准识别图片文字，智能匹配字体", "icon": "edit"},
            "ai-edit": {"name": "AI图像处理", "description": "智能美颜、抠图换背景、专业级P图", "icon": "wand-magic-sparkles"}
        }',
        '任务类型配置'
    ),
    (
        'pricing_plans',
        '{
            "free": {
                "name": "免费版",
                "price": 0,
                "currency": "CNY",
                "interval": "month",
                "features": ["每日10次免费使用", "基础功能体验", "标准处理速度"],
                "limits": {"dailyQuota": 10, "fileSize": 10485760, "batchSize": 1}
            },
            "basic": {
                "name": "基础版",
                "price": 29,
                "currency": "CNY",
                "interval": "month",
                "features": ["每月100次使用", "所有基础功能", "高速处理", "5GB云存储"],
                "limits": {"dailyQuota": 100, "fileSize": 20971520, "batchSize": 5}
            },
            "professional": {
                "name": "专业版",
                "price": 99,
                "currency": "CNY",
                "interval": "month",
                "features": ["每月500次使用", "所有高级功能", "批量处理（10个）", "20GB云存储", "优先客服支持"],
                "limits": {"dailyQuota": 500, "fileSize": 52428800, "batchSize": 10}
            },
            "enterprise": {
                "name": "企业版",
                "price": 399,
                "currency": "CNY",
                "interval": "month",
                "features": ["无限次使用", "所有功能解锁", "批量处理（无限）", "100GB云存储", "API接口 + 专属客服"],
                "limits": {"dailyQuota": -1, "fileSize": 104857600, "batchSize": 20}
            }
        }',
        '定价方案配置'
    ),
    (
        'default_settings',
        '{
            "language": "zh-CN",
            "theme": "light",
            "translation": {
                "sourceLanguage": "auto",
                "targetLanguage": "en",
                "documentType": "other",
                "preserveFormat": true,
                "useOfficialTemplate": false,
                "addCertification": false
            }
        }',
        '默认用户设置'
    ),
    (
        'api_endpoints',
        '{
            "auth": {
                "visitor": "/api/auth/visitor",
                "register": "/api/auth/register",
                "login": "/api/auth/login",
                "logout": "/api/auth/logout"
            },
            "process": {
                "translate": "/api/process/translate",
                "watermark": "/api/process/watermark",
                "textEdit": "/api/process/text-edit",
                "aiEdit": "/api/process/ai-edit",
                "status": "/api/process/status"
            },
            "upload": "/api/upload",
            "quota": "/api/quota/info"
        }',
        'API端点配置'
    ),
    (
        'feature_flags',
        '{
            "enableRegistration": true,
            "enablePayment": true,
            "enableBatchProcessing": true,
            "enableApiAccess": false,
            "maintenanceMode": false
        }',
        '功能开关配置'
    ),
    (
        'system_stats',
        '{
            "totalUsers": 0,
            "totalVisitors": 0,
            "totalTasks": 0,
            "totalProcessingTime": 0,
            "lastUpdated": "2025-01-03T00:00:00Z"
        }',
        '系统统计信息'
    )
ON CONFLICT (config_key) DO NOTHING;

-- 创建系统统计更新函数
CREATE OR REPLACE FUNCTION update_system_stats()
RETURNS VOID AS $$
DECLARE
    v_total_users INTEGER;
    v_total_visitors INTEGER;
    v_total_tasks INTEGER;
    v_total_processing_time BIGINT;
BEGIN
    -- 统计用户数量
    SELECT COUNT(*) INTO v_total_users FROM users;
    
    -- 统计访客数量
    SELECT COUNT(*) INTO v_total_visitors FROM visitors;
    
    -- 统计任务数量
    SELECT COUNT(*) INTO v_total_tasks FROM processing_tasks;
    
    -- 统计总处理时间
    SELECT COALESCE(SUM(processing_time), 0) INTO v_total_processing_time 
    FROM processing_tasks 
    WHERE processing_time IS NOT NULL;
    
    -- 更新系统统计
    UPDATE system_configs 
    SET 
        config_value = jsonb_build_object(
            'totalUsers', v_total_users,
            'totalVisitors', v_total_visitors,
            'totalTasks', v_total_tasks,
            'totalProcessingTime', v_total_processing_time,
            'lastUpdated', NOW()
        ),
        updated_at = NOW()
    WHERE config_key = 'system_stats';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 创建获取系统配置的函数
CREATE OR REPLACE FUNCTION get_system_config(p_config_key TEXT)
RETURNS JSONB AS $$
DECLARE
    v_config_value JSONB;
BEGIN
    SELECT config_value INTO v_config_value
    FROM system_configs
    WHERE config_key = p_config_key;
    
    RETURN COALESCE(v_config_value, '{}'::JSONB);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 创建更新系统配置的函数
CREATE OR REPLACE FUNCTION update_system_config(
    p_config_key TEXT,
    p_config_value JSONB,
    p_description TEXT DEFAULT NULL
)
RETURNS BOOLEAN AS $$
BEGIN
    INSERT INTO system_configs (config_key, config_value, description)
    VALUES (p_config_key, p_config_value, p_description)
    ON CONFLICT (config_key)
    DO UPDATE SET
        config_value = EXCLUDED.config_value,
        description = COALESCE(EXCLUDED.description, system_configs.description),
        updated_at = NOW();
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;