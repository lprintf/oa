from fastapi import FastAPI
from contextlib import asynccontextmanager
from .api import auth, project, affairs, org, dashboard, customer, business
from .core.database import engine, Base, AsyncSessionLocal
from sqlalchemy import select
from .models import auth as auth_models, project as project_models, affairs as affairs_models

@asynccontextmanager
async def lifespan(app: FastAPI):
    # 开发环境下自动建表
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    
    # 初始化 RBAC 种子数据
    async with AsyncSessionLocal() as db:
        async with db.begin():
            # 检查是否已初始化
            result = await db.execute(select(auth_models.Role))
            if not result.scalars().first():
                # 预设角色
                admin_role = auth_models.Role(id="admin", name="系统管理员", description="拥有所有权限")
                pm_role = auth_models.Role(id="pm", name="项目经理", description="管理项目与审批事务")
                emp_role = auth_models.Role(id="employee", name="普通员工", description="基础业务操作")
                
                db.add_all([admin_role, pm_role, emp_role])
                
                # 预设部门
                root_dept = auth_models.Department(id="D001", name="柏瀚科技")
                dev_dept = auth_models.Department(id="D002", name="研发中心", parent_id="D001")
                admin_dept = auth_models.Department(id="D003", name="总经办", parent_id="D001")
                db.add_all([root_dept, dev_dept, admin_dept])
                
                # 预设用户 (直接关联上面定义的角色和部门)
                admin_user = auth_models.User(
                    id="U001", email="admin@example.com", name="系统管理员", department_id="D003"
                )
                admin_user.roles.append(admin_role)
                db.add(admin_user)
                
    yield

app = FastAPI(title="OA Office Management System API", lifespan=lifespan)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(project.router, prefix="/api/projects", tags=["projects"])
app.include_router(affairs.router, prefix="/api/affairs", tags=["affairs"])
app.include_router(org.router, prefix="/api/org", tags=["org"])
app.include_router(dashboard.router, prefix="/api/dashboard", tags=["dashboard"])
app.include_router(customer.router, prefix="/api/customers", tags=["customers"])
app.include_router(business.router, prefix="/api/business", tags=["business"])

@app.get("/")
async def root():
    return {"message": "OA API is running"}
