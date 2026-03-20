from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional
from pydantic import BaseModel
from app.core.database import get_db
from app.models.affairs import Supply, Reimbursement, Vehicle, VehicleRequest, ApprovalLog
from datetime import datetime

router = APIRouter()

class SupplySchema(BaseModel):
    id: int
    name: str
    category: str
    unit: str
    stock: int

    class Config:
        from_attributes = True

@router.get("/supplies", response_model=List[SupplySchema])
async def list_supplies(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Supply))
    supplies = result.scalars().all()
    
    if not supplies:
        # 种子数据
        db.add_all([
            Supply(name="A4 打印纸", category="办公耗材", unit="箱", stock=50),
            Supply(name="签字笔", category="书写工具", unit="支", stock=200),
        ])
        await db.commit()
        return await list_supplies(db)
        
    return supplies


class SupplyCreate(BaseModel):
    name: str
    category: str = "办公耗材"
    unit: str = "个"
    stock: int = 0


@router.post("/supplies", response_model=SupplySchema)
async def create_supply(data: SupplyCreate, db: AsyncSession = Depends(get_db)):
    """新增用品"""
    supply = Supply(**data.model_dump())
    db.add(supply)
    await db.commit()
    await db.refresh(supply)
    return supply


@router.put("/supplies/{supply_id}", response_model=SupplySchema)
async def update_supply(supply_id: int, data: SupplyCreate, db: AsyncSession = Depends(get_db)):
    """修改用品"""
    result = await db.execute(select(Supply).filter(Supply.id == supply_id))
    supply = result.scalars().first()
    if not supply:
        return {"error": "not found"}
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(supply, k, v)
    await db.commit()
    await db.refresh(supply)
    return supply


class ReimbursementSchema(BaseModel):
    id: int
    title: str
    amount: float
    applicant_id: str
    status: str
    remark: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ReimbursementCreate(BaseModel):
    title: str
    amount: float
    applicant_id: str
    remark: Optional[str] = None

@router.get("/reimbursements", response_model=List[ReimbursementSchema])
async def list_reimbursements(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Reimbursement).order_by(Reimbursement.id.desc()))
    return result.scalars().all()

@router.post("/reimbursements", response_model=ReimbursementSchema)
async def create_reimbursement(data: ReimbursementCreate, db: AsyncSession = Depends(get_db)):
    reim = Reimbursement(**data.model_dump())
    db.add(reim)
    await db.commit()
    await db.refresh(reim)
    return reim


@router.put("/reimbursements/{reim_id}")
async def update_reimbursement(reim_id: int, data: ReimbursementCreate, db: AsyncSession = Depends(get_db)):
    """修改报销"""
    result = await db.execute(select(Reimbursement).filter(Reimbursement.id == reim_id))
    reim = result.scalars().first()
    if not reim:
        return {"error": "not found"}
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(reim, k, v)
    await db.commit()
    return {"status": "ok"}

class VehicleSchema(BaseModel):
    id: int
    plate_number: str
    model: Optional[str] = None
    status: str

    class Config:
        from_attributes = True

@router.get("/vehicles", response_model=List[VehicleSchema])
async def list_vehicles(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Vehicle))
    vehicles = result.scalars().all()
    if not vehicles:
        db.add_all([
            Vehicle(plate_number="京A88888", model="奥迪 A6L", status="available"),
            Vehicle(plate_number="京A99999", model="丰田 埃尔法", status="in_use"),
        ])
        await db.commit()
        return await list_vehicles(db)
    return vehicles

class VehicleRequestSchema(BaseModel):
    id: int
    applicant_id: str
    vehicle_id: int
    start_time: datetime
    end_time: datetime
    reason: str
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class VehicleRequestCreate(BaseModel):
    applicant_id: str
    vehicle_id: int
    start_time: datetime
    end_time: datetime
    reason: str

@router.get("/vehicles/requests", response_model=List[VehicleRequestSchema])
async def list_vehicle_requests(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(VehicleRequest).order_by(VehicleRequest.id.desc()))
    return result.scalars().all()

@router.post("/vehicles/requests", response_model=VehicleRequestSchema)
async def create_vehicle_request(data: VehicleRequestCreate, db: AsyncSession = Depends(get_db)):
    req = VehicleRequest(**data.model_dump())
    db.add(req)
    await db.commit()
    await db.refresh(req)
    return req

class ActionRequest(BaseModel):
    user_id: str
    action: str # APPROVED or REJECTED
    remark: Optional[str] = None

@router.post("/reimbursements/{id}/action")
async def action_reimbursement(id: int, req: ActionRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Reimbursement).filter(Reimbursement.id == id))
    reim = result.scalars().first()
    if not reim:
        return {"error": "not found"}
    
    reim.status = req.action
    
    log = ApprovalLog(
        target_type="reimbursement", 
        target_id=id, 
        user_id=req.user_id, 
        action=req.action, 
        remark=req.remark
    )
    db.add(log)
    await db.commit()
    return {"status": "success", "new_status": req.action}

@router.post("/vehicles/requests/{id}/action")
async def action_vehicle_request(id: int, req: ActionRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(VehicleRequest).filter(VehicleRequest.id == id))
    vreq = result.scalars().first()
    if not vreq:
        return {"error": "not found"}
    
    vreq.status = req.action
    if req.action == "APPROVED":
        # Maybe lock the vehicle here if logic demands, or set status to in_use on start_time
        pass

    log = ApprovalLog(
        target_type="vehicle_request", 
        target_id=id, 
        user_id=req.user_id, 
        action=req.action, 
        remark=req.remark
    )
    db.add(log)
    await db.commit()
    return {"status": "success", "new_status": req.action}
