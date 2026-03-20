from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.core.database import get_db
from app.models.project import Project, Customer
from app.models.auth import User, Department
from app.models.affairs import Supply, Vehicle, VehicleRequest, Reimbursement

router = APIRouter()

@router.get("/summary")
async def get_summary(db: AsyncSession = Depends(get_db)):
    """获取工作台概览数据"""
    project_count = (await db.execute(select(func.count(Project.id)))).scalar() or 0
    customer_count = (await db.execute(select(func.count(Customer.id)))).scalar() or 0
    vehicle_req_count = (await db.execute(select(func.count(VehicleRequest.id)))).scalar() or 0
    reimbursement_count = (await db.execute(select(func.count(Reimbursement.id)))).scalar() or 0
    supply_count = (await db.execute(select(func.count(Supply.id)))).scalar() or 0
    
    # 统计待处理事务
    pending_reimb = (await db.execute(
        select(func.count(Reimbursement.id)).where(Reimbursement.status == "PENDING")
    )).scalar() or 0
    pending_vehicle = (await db.execute(
        select(func.count(VehicleRequest.id)).where(VehicleRequest.status == "PENDING")
    )).scalar() or 0
    
    return {
        "project_count": project_count,
        "contract_count": project_count,  # contracts relate to projects for now
        "customer_count": customer_count,
        "vehicle_request_count": vehicle_req_count,
        "reimbursement_count": reimbursement_count,
        "supply_count": supply_count,
        "pending_tasks": pending_reimb + pending_vehicle,
    }

