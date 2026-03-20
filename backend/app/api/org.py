from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List, Optional
from pydantic import BaseModel
from app.core.database import get_db
from app.models.auth import Department, User, Role, Permission

router = APIRouter()

class DepartmentSchema(BaseModel):
    id: str
    name: str
    parent_id: Optional[str] = None
    children: List['DepartmentSchema'] = []

    class Config:
        from_attributes = True

# Required for recursive models in Pydantic v2
DepartmentSchema.model_rebuild()

class UserListSchema(BaseModel):
    id: str
    email: str
    name: str
    department_id: Optional[str] = None
    department_name: Optional[str] = None
    roles: List[str] = []

    class Config:
        from_attributes = True


class DepartmentCreate(BaseModel):
    id: str
    name: str
    parent_id: Optional[str] = None


class UserCreate(BaseModel):
    id: str
    email: str
    name: str
    department_id: Optional[str] = None


class RoleSchema(BaseModel):
    id: str
    name: str
    description: Optional[str] = None

    class Config:
        from_attributes = True


class RoleCreate(BaseModel):
    id: str
    name: str
    description: Optional[str] = None


@router.get("/departments", response_model=List[DepartmentSchema])
async def list_departments(db: AsyncSession = Depends(get_db)):
    """获取所有部门并组装为树形结构"""
    result = await db.execute(select(Department))
    deps = result.scalars().all()
    
    # 构建树形结构
    dep_map = {d.id: {"id": d.id, "name": d.name, "parent_id": d.parent_id, "children": []} for d in deps}
    roots = []
    
    for d in deps:
        if d.parent_id and d.parent_id in dep_map:
            dep_map[d.parent_id]["children"].append(dep_map[d.id])
        else:
            roots.append(dep_map[d.id])
            
    return roots


@router.post("/departments")
async def create_department(data: DepartmentCreate, db: AsyncSession = Depends(get_db)):
    """添加部门"""
    dept = Department(**data.model_dump())
    db.add(dept)
    await db.commit()
    return {"status": "ok", "id": dept.id}


@router.get("/users", response_model=List[UserListSchema])
async def list_users(db: AsyncSession = Depends(get_db)):
    """获取所有员工及关联的部门、角色信息"""
    stmt = select(User).options(
        selectinload(User.department),
        selectinload(User.roles)
    )
    result = await db.execute(stmt)
    users = result.scalars().all()
    
    return [
        {
            "id": u.id,
            "email": u.email,
            "name": u.name,
            "department_id": u.department_id,
            "department_name": u.department.name if u.department else None,
            "roles": [r.name for r in u.roles]
        }
        for u in users
    ]


@router.post("/users")
async def create_user(data: UserCreate, db: AsyncSession = Depends(get_db)):
    """新增人员"""
    user = User(**data.model_dump())
    db.add(user)
    await db.commit()
    return {"status": "ok", "id": user.id}


@router.get("/roles", response_model=List[RoleSchema])
async def list_roles(db: AsyncSession = Depends(get_db)):
    """获取所有角色"""
    result = await db.execute(select(Role))
    return result.scalars().all()


@router.post("/roles")
async def create_role(data: RoleCreate, db: AsyncSession = Depends(get_db)):
    """新建角色"""
    role = Role(**data.model_dump())
    db.add(role)
    await db.commit()
    return {"status": "ok", "id": role.id}


@router.put("/departments/{dept_id}")
async def update_department(dept_id: str, data: DepartmentCreate, db: AsyncSession = Depends(get_db)):
    """修改部门"""
    result = await db.execute(select(Department).filter(Department.id == dept_id))
    dept = result.scalars().first()
    if not dept:
        return {"error": "not found"}
    dept.name = data.name
    dept.parent_id = data.parent_id
    await db.commit()
    return {"status": "ok"}


@router.put("/users/{user_id}")
async def update_user(user_id: str, data: UserCreate, db: AsyncSession = Depends(get_db)):
    """修改人员"""
    result = await db.execute(select(User).filter(User.id == user_id))
    user = result.scalars().first()
    if not user:
        return {"error": "not found"}
    user.name = data.name
    user.email = data.email
    user.department_id = data.department_id
    await db.commit()
    return {"status": "ok"}


@router.put("/roles/{role_id}")
async def update_role(role_id: str, data: RoleCreate, db: AsyncSession = Depends(get_db)):
    """修改角色"""
    result = await db.execute(select(Role).filter(Role.id == role_id))
    role = result.scalars().first()
    if not role:
        return {"error": "not found"}
    role.name = data.name
    role.description = data.description
    await db.commit()
    return {"status": "ok"}


@router.delete("/departments/{dept_id}")
async def delete_department(dept_id: str, db: AsyncSession = Depends(get_db)):
    """删除部门"""
    result = await db.execute(select(Department).filter(Department.id == dept_id))
    dept = result.scalars().first()
    if not dept:
        return {"error": "not found"}
    await db.delete(dept)
    await db.commit()
    return {"status": "ok"}


@router.delete("/users/{user_id}")
async def delete_user(user_id: str, db: AsyncSession = Depends(get_db)):
    """删除人员"""
    result = await db.execute(select(User).filter(User.id == user_id))
    user = result.scalars().first()
    if not user:
        return {"error": "not found"}
    await db.delete(user)
    await db.commit()
    return {"status": "ok"}


@router.delete("/roles/{role_id}")
async def delete_role(role_id: str, db: AsyncSession = Depends(get_db)):
    """删除角色"""
    result = await db.execute(select(Role).filter(Role.id == role_id))
    role = result.scalars().first()
    if not role:
        return {"error": "not found"}
    await db.delete(role)
    await db.commit()
    return {"status": "ok"}



