# 工时记录管家 (Work Hours Manager)

一款现代化、全栈式的工时记录系统。包含 Java 后端、uni-app 小程序前端以及 Vue 3 网页管理端。

## 🛠 技术栈
- **Frontend (Web Admin)**: Vue 3 + Vite + Element Plus + Tailwind CSS
- **Frontend (Mini Program)**: uni-app (Vue 3)
- **Backend**: Spring Boot 3 + MyBatis Plus + **Spring Security 6** + **JWT (jjwt)** + MySQL 8.0
- **Infrastructure**: Docker + Nginx

## 🚀 启动指南 (How to Run)

### 1. 后端与管理端 (Docker)
1. 确保 Docker Desktop 已启动。
2. **环境变量配置**: 
   - 复制根目录下的示例文件：`cp .env.example .env`
   - 根据需要修改 `.env` 中的密码（默认密码为 `root`）。
3. 在项目根目录执行：
   ```bash
   docker compose up --build
   ```
4. 等待容器构建并启动完成。

### 2. 微信小程序 (uni-app)
支持多种方式运行：

#### 终端运行 (命令行)
1. 进入目录：`cd frontend/uni-app-timer`
2. 安装依赖：`npm install`
3. 运行微信小程序编译：
   ```bash
   npm run dev:mp-weixin
   ```
   *编译成功后，使用微信开发者工具导入 `dist/dev/mp-weixin` 目录。*
   *(注：小程序源码已移动至 `src/` 目录以支持 Vite 编译)*

#### HBuilderX 运行 (图形界面)
1. **导入项目**：将 `frontend/uni-app-timer` 文件夹导入 HBuilderX。
2. **运行测试**：点击“运行” -> “运行到内置浏览器”或“微信开发者工具”。

## 🔑 登录信息 (Login Info)
- **网页管理端**: 
  - **账号**: `admin`
  - **初次登录密码**: `admin123` *(首次登录后系统会自动初始化账号)*
- **小程序端**: 
  - 首次进入输入 **“真实姓名”** 及 **“设定的密码”** 进行登录。如果是第一次登录，系统将使用该姓名和密码创建账号；之后登录需验证该密码。

## 🔗 服务地址 (Services)
- **网页管理端**: [http://localhost:33464](http://localhost:33464)
- **后端 API**: [http://localhost:53464/api](http://localhost:53464/api)
- **数据库**: `localhost:34646` (user: `root` / pass: 见 `.env` 中的 `MYSQL_ROOT_PASSWORD`)

## ✨ 核心功能亮点 (Highlights)
 1. **统一鉴权中心**: 引入 **Spring Security + JWT** 鉴权体系，所有 API 请求均需携带 Bearer Token 验证。
 2. **环境隔离与安全**: 采用 `.env` 配置文件管理敏感凭据，所有密码均通过环境变量注入，避免代码库中出现明文密码。
 3. **多端身份隔离**: 实现了管理端与小程序端的逻辑隔离。普通用户仅能查看/删除自己的记录，管理员拥有全局管控权限。
 4. **真实数据驱动**: 网页端统计卡片已对接后端真实接口，实时反映打卡情况。
 5. **动态项目选择**: 管理端“项目名称”支持下拉选择或直接输入。
 6. **刘海屏适配**: 小程序端完美适配所有手机顶部安全高度。
 7. **现代化 UI**: 极致的毛玻璃设计、渐变色按钮以及流畅的动效。

---

## 🐳 Docker 优化说明
- 本项目严格遵守容器化标准，实现 100% 容器化部署。
- 后端使用 `maven:3.9-eclipse-temurin-17` 多阶段构建。
- 前端使用 `node:20` 构建并由 `nginx:alpine` 托管。
- 端口号根据项目 ID (3464) 进行了偏移：33464 (Web), 53464 (API), 34646 (DB)。
