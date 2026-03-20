from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional
from pydantic import BaseModel
from app.core.database import get_db
from app.models.auth import User, Role

router = APIRouter()

class RoleSchema(BaseModel):
    id: str
    name: str
    description: Optional[str] = None

    class Config:
        from_attributes = True

class UserInfoSchema(BaseModel):
    user_id: Optional[str]
    user_email: Optional[str]
    user_name: Optional[str]
    department_id: Optional[str] = None
    department_name: Optional[str] = None
    roles: List[str] = []

@router.get("/user", response_model=UserInfoSchema)
async def get_user_info(request: Request, db: AsyncSession = Depends(get_db)):
    """获取当前用户信息（联合网关 Header 与数据库角色）"""
    user_id = request.headers.get("X-User-Id")
    user_email = request.headers.get("X-User-Email")
    user_name = request.headers.get("X-User-Name")

    if not user_id:
        # Mock 环境下提供默认管理员身份
        user_id = "U001"
        user_email = "admin@example.com"
        user_name = "本地测试管理员"

    # 查询数据库中的角色信息与部门信息
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(User).options(selectinload(User.roles), selectinload(User.department)).filter(User.id == user_id)
    )
    user = result.scalars().first()
    
    roles = []
    department_id = None
    department_name = None
    if user:
        roles = [r.id for r in user.roles]
        department_id = user.department_id
        if user.department:
            department_name = user.department.name
    
    return {
        "user_id": user_id,
        "user_email": user_email,
        "user_name": user_name,
        "department_id": department_id,
        "department_name": department_name,
        "roles": roles,
    }

@router.get("/roles", response_model=List[RoleSchema])
async def list_roles(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Role))
    return result.scalars().all()
