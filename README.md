# 柏瀚科技 OA 办公管理系统

这是一个现代化的企业办公管理系统 (Office Automation)，采用前后端分离架构，旨在提供高效的项目、事务和组织管理功能。

## 🚀 核心特性

- **权限管理 (RBAC)**: 基于角色的访问控制，支持多级部门、角色和用户管理。
- **项目管理**: 全生命周期的项目跟踪与协作。
- **事务处理**: 包括办公用品申领、报销申请等日常办公流程。
- **组织架构**: 可视化的组织架构管理，支持多层级部门设置。
- **数据面板**: 实时数据分析与统计仪表盘。
- **客户与业务管理**: 完整的客户信息管理与业务线跟踪。

## 🛠 技术栈

### 后端 (Backend)
- **框架**: [FastAPI](https://fastapi.tiangolo.com/) (Python)
- **数据库**: [PostgreSQL](https://www.postgresql.org/)
- **ORM**: [SQLAlchemy](https://www.sqlalchemy.org/) (异步驱动)
- **容器化**: Docker

### 前端 (Frontend)
- **框架**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **语言**: TypeScript
- **样式**: [Tailwind CSS](https://tailwindcss.com/)
- **组件库**: [Radix UI](https://www.radix-ui.com/) + [Lucide React](https://lucide.dev/)
- **路由**: React Router

### 运维/部署
- **反向代理**: Nginx
- **容器编排**: Docker Compose

## 📁 项目结构

```text
.
├── backend/            # FastAPI 后端项目
│   ├── app/            # 核心业务逻辑
│   ├── tests/          # 后端测试用例
│   └── Dockerfile      # 后端构建镜像
├── frontend/           # React 前端项目
│   ├── src/            # 前端源码
│   └── vite.config.ts  # Vite 配置
├── docs/               # 项目文档与规范
├── nginx.conf          # Nginx 配置文件
└── docker-compose.yml  # 本地开发环境编排
```

## 🛠 本地开发环境搭建

### 前置要求
- Docker & Docker Compose
- Node.js (推荐 v18+)
- Python (推荐 3.10+)

### 快速启动

1.  **克隆项目**:
    ```bash
    git clone <project-url>
    cd oa
    ```

2.  **编译前端**:
    由于 Docker Compose 中的 Nginx 直接映射了前端的 `dist` 目录，启动前需要先编译：
    ```bash
    cd frontend
    npm install
    npm run build
    cd ..
    ```

3.  **启动容器服务**:
    ```bash
    docker-compose up -d
    ```
    这会启动以下服务：
    - `api`: 后端 API 服务 (默认端口 8000 可访问，通过 Nginx 转发到 8080)
    - `db`: PostgreSQL 数据库
    - `nginx`: 反向代理服务器 (访问地址: http://localhost:8080)

3.  **前端开发模式**:
    在生产或完整环境部署前，可以单独运行前端 dev server 以获得更好的 HMR 体验：
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

### 初始化数据
系统在首次启动时会自动根据 `backend/app/main.py` 中的 `lifespan` 逻辑创建数据库表并初始化演示角色 (admin, pm, employee) 及部门。

## 📄 许可证

[MIT License](LICENSE)
