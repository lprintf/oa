from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import joinedload
from typing import List, Optional
from datetime import date
from pydantic import BaseModel
from app.core.database import get_db
from app.models.project import Project, Customer
from app.models.auth import User

router = APIRouter()

class ProjectSchema(BaseModel):
    id: int
    name: str
    code: str
    customer_name: Optional[str] = None
    supervisor_name: Optional[str] = None
    participants: Optional[List[str]] = None
    start_date: date
    end_date: Optional[date] = None
    status: str

    class Config:
        from_attributes = True

@router.get("/", response_model=List[ProjectSchema])
async def list_projects(db: AsyncSession = Depends(get_db)):
    """获取项目清单"""
    stmt = select(Project).options(
        joinedload(Project.customer),
        joinedload(Project.supervisor)
    )
    result = await db.execute(stmt)
    projects = result.scalars().all()
    
    output = []
    for p in projects:
        output.append(ProjectSchema(
            id=p.id,
            name=p.name,
            code=p.code,
            customer_name=p.customer.name if p.customer else "未知客户",
            supervisor_name=p.supervisor.name if p.supervisor else "未分配",
            participants=p.participants or [],
            start_date=p.start_date,
            end_date=p.end_date,
            status=p.status
        ))
    
    # 注入种子数据 (如果为空)
    if not output:
        # 查找或创建一个客户
        cust_res = await db.execute(select(Customer).limit(1))
        customer = cust_res.scalar_one_or_none()
        if not customer:
            customer = Customer(name="柏瀚科技")
            db.add(customer)
            await db.flush()
        
        # 查找一个用户作为负责人
        user_res = await db.execute(select(User).limit(1))
        user = user_res.scalar_one_or_none()
        
        new_project = Project(
            name="柏瀚办公系统研发", 
            code="BH-2024-001", 
            customer_id=customer.id,
            supervisor_id=user.id if user else None,
            participants=["研发部全体", "产品经理"],
            start_date=date(2024, 1, 1),
            status="in_progress"
        )
        db.add(new_project)
        await db.commit()
        return await list_projects(db)

    return output

class ProjectCreate(BaseModel):
    name: str
    code: str
    customer_id: int
    supervisor_id: Optional[str] = None
    participants: Optional[List[str]] = None
    start_date: date
    end_date: Optional[date] = None
    status: str = "planning"
    description: Optional[str] = None


@router.post("/")
async def create_project(data: ProjectCreate, db: AsyncSession = Depends(get_db)):
    """创建项目"""
    obj = Project(**data.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return {"status": "ok", "id": obj.id}


@router.delete("/{project_id}")
async def delete_project(project_id: int, db: AsyncSession = Depends(get_db)):
    """删除项目"""
    result = await db.execute(select(Project).filter(Project.id == project_id))
    project = result.scalars().first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    await db.delete(project)
    await db.commit()
    return {"status": "ok"}


@router.put("/{project_id}")
async def update_project(project_id: int, data: ProjectCreate, db: AsyncSession = Depends(get_db)):
    """修改项目"""
    result = await db.execute(select(Project).filter(Project.id == project_id))
    project = result.scalars().first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(project, k, v)
    await db.commit()
    return {"status": "ok", "id": project.id}

