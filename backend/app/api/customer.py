from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional
from pydantic import BaseModel
from app.core.database import get_db
from app.models.project import Customer

router = APIRouter()


class CustomerSchema(BaseModel):
    id: int
    name: str
    contact_person: Optional[str] = None
    phone: Optional[str] = None

    class Config:
        from_attributes = True


class CustomerCreate(BaseModel):
    name: str
    contact_person: Optional[str] = None
    phone: Optional[str] = None


@router.get("/", response_model=List[CustomerSchema])
async def list_customers(db: AsyncSession = Depends(get_db)):
    """获取客户列表"""
    result = await db.execute(select(Customer).order_by(Customer.id.desc()))
    return result.scalars().all()


@router.post("/", response_model=CustomerSchema)
async def create_customer(data: CustomerCreate, db: AsyncSession = Depends(get_db)):
    """新增客户"""
    customer = Customer(**data.model_dump())
    db.add(customer)
    await db.commit()
    await db.refresh(customer)
    return customer


@router.delete("/{customer_id}")
async def delete_customer(customer_id: int, db: AsyncSession = Depends(get_db)):
    """删除客户"""
    result = await db.execute(select(Customer).filter(Customer.id == customer_id))
    customer = result.scalars().first()
    if not customer:
        return {"error": "not found"}
    await db.delete(customer)
    await db.commit()
    return {"status": "ok"}


@router.put("/{customer_id}")
async def update_customer(customer_id: int, data: CustomerCreate, db: AsyncSession = Depends(get_db)):
    """修改客户"""
    result = await db.execute(select(Customer).filter(Customer.id == customer_id))
    customer = result.scalars().first()
    if not customer:
        return {"error": "not found"}
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(customer, k, v)
    await db.commit()
    await db.refresh(customer)
    return customer

