-- 智影AI助手 V3.0 存储配置
-- 创建时间: 2025-01-03
-- 描述: 创建文件存储桶和访问策略

-- 创建文件存储桶
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    (
        'zhiying-ai-files',
        'zhiying-ai-files',
        false,
        52428800, -- 50MB
        ARRAY[
            'image/jpeg',
            'image/png', 
            'image/webp',
            'image/gif',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ]
    ),
    (
        'avatars',
        'avatars',
        true,
        5242880, -- 5MB
        ARRAY[
            'image/jpeg',
            'image/png',
            'image/webp'
        ]
    )
ON CONFLICT (id) DO NOTHING;

-- 创建文件存储策略

-- zhiying-ai-files 桶策略
-- 用户可以上传文件到自己的目录
CREATE POLICY "Users can upload files" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'zhiying-ai-files' AND
        (
            -- 认证用户可以上传到自己的目录
            (auth.uid()::text = (storage.foldername(name))[1]) OR
            -- 访客可以上传到访客目录
            (
                (storage.foldername(name))[1] = 'visitors' AND
                current_setting('request.headers', true)::json->>'x-visitor-id' = (storage.foldername(name))[2]
            )
        )
    );

-- 用户可以查看自己的文件
CREATE POLICY "Users can view own files" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'zhiying-ai-files' AND
        (
            -- 认证用户可以查看自己的文件
            (auth.uid()::text = (storage.foldername(name))[1]) OR
            -- 访客可以查看自己的文件
            (
                (storage.foldername(name))[1] = 'visitors' AND
                current_setting('request.headers', true)::json->>'x-visitor-id' = (storage.foldername(name))[2]
            )
        )
    );

-- 用户可以删除自己的文件
CREATE POLICY "Users can delete own files" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'zhiying-ai-files' AND
        (
            -- 认证用户可以删除自己的文件
            (auth.uid()::text = (storage.foldername(name))[1]) OR
            -- 访客可以删除自己的文件
            (
                (storage.foldername(name))[1] = 'visitors' AND
                current_setting('request.headers', true)::json->>'x-visitor-id' = (storage.foldername(name))[2]
            )
        )
    );

-- avatars 桶策略
-- 用户可以上传自己的头像
CREATE POLICY "Users can upload avatars" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'avatars' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- 所有人都可以查看头像（公开桶）
CREATE POLICY "Anyone can view avatars" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

-- 用户可以更新自己的头像
CREATE POLICY "Users can update own avatars" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'avatars' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- 用户可以删除自己的头像
CREATE POLICY "Users can delete own avatars" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'avatars' AND
        auth.uid()::text = (storage.foldername(name))[1]
    );

-- 服务角色可以管理所有存储对象
CREATE POLICY "Service role can manage all objects" ON storage.objects
    FOR ALL USING (
        current_setting('role') = 'service_role'
    );

-- 创建文件清理函数
CREATE OR REPLACE FUNCTION cleanup_storage_files()
RETURNS INTEGER AS $$
DECLARE
    expired_files RECORD;
    deleted_count INTEGER := 0;
BEGIN
    -- 查找过期的文件记录
    FOR expired_files IN
        SELECT file_key, bucket_id
        FROM temp_files tf
        WHERE tf.expires_at < NOW()
    LOOP
        -- 从存储中删除文件
        DELETE FROM storage.objects 
        WHERE bucket_id = 'zhiying-ai-files' 
        AND name = expired_files.file_key;
        
        deleted_count := deleted_count + 1;
    END LOOP;
    
    -- 删除数据库中的过期文件记录
    DELETE FROM temp_files WHERE expires_at < NOW();
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 创建获取文件上传URL的函数
CREATE OR REPLACE FUNCTION get_upload_url(
    p_file_name TEXT,
    p_file_size INTEGER,
    p_mime_type TEXT,
    p_visitor_id VARCHAR(64) DEFAULT NULL,
    p_user_id UUID DEFAULT NULL
)
RETURNS TABLE(
    file_key TEXT,
    upload_url TEXT,
    expires_at TIMESTAMPTZ
) AS $$
DECLARE
    v_file_key TEXT;
    v_folder_path TEXT;
    v_expires_at TIMESTAMPTZ;
BEGIN
    -- 设置文件过期时间（24小时后）
    v_expires_at := NOW() + INTERVAL '24 hours';
    
    -- 生成文件路径
    IF p_user_id IS NOT NULL THEN
        v_folder_path := p_user_id::text;
    ELSIF p_visitor_id IS NOT NULL THEN
        v_folder_path := 'visitors/' || p_visitor_id;
    ELSE
        RAISE EXCEPTION 'Either user_id or visitor_id must be provided';
    END IF;
    
    -- 生成唯一文件键
    v_file_key := v_folder_path || '/' || 
                  extract(epoch from NOW())::bigint || '_' ||
                  encode(gen_random_bytes(8), 'hex') || '_' ||
                  p_file_name;
    
    -- 插入临时文件记录
    INSERT INTO temp_files (
        file_key, 
        original_name, 
        file_size, 
        mime_type, 
        visitor_id, 
        user_id, 
        expires_at
    )
    VALUES (
        v_file_key,
        p_file_name,
        p_file_size,
        p_mime_type,
        p_visitor_id,
        p_user_id,
        v_expires_at
    );
    
    -- 返回结果
    RETURN QUERY SELECT 
        v_file_key as file_key,
        -- 这里应该生成实际的预签名上传URL，暂时返回占位符
        '/api/upload/' || v_file_key as upload_url,
        v_expires_at as expires_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;