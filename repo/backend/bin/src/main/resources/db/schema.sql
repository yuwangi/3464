-- 数据库初始化脚本
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS timer_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE timer_db;

CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'USER',
    create_time DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS work_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    user_name VARCHAR(100),
    project VARCHAR(200),
    content TEXT,
    hours DOUBLE,
    start_time DATETIME,
    end_time DATETIME,
    create_time DATETIME
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 插入演示数据 (中文)
INSERT INTO work_records (user_name, project, content, hours, start_time, create_time) VALUES 
('张三', '龙猫OA系统', '完成工时记录模块后端开发', 4.5, '2026-03-01 09:00:00', NOW()),
('李四', '电商平台小程序', '对接微信支付接口', 6.0, '2026-03-01 10:00:00', NOW()),
('王五', '内部管理端UI', '使用 Tailwind CSS 优化组件样式', 3.0, '2026-03-01 14:00:00', NOW());
