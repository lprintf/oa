from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel
from app.core.database import get_db
from app.models.affairs import Contract, Invoice, SupplyClaim

router = APIRouter()


# ── Contract ──────────────────────────────────
class ContractSchema(BaseModel):
    id: int
    code: str
    name: str
    contract_type: str
    customer_name: Optional[str] = None
    amount: float
    sign_date: Optional[datetime] = None
    status: str
    remark: Optional[str] = None

    class Config:
        from_attributes = True


class ContractCreate(BaseModel):
    code: str
    name: str
    contract_type: str  # income / expense
    customer_name: Optional[str] = None
    amount: float = 0
    sign_date: Optional[datetime] = None
    status: str = "draft"
    remark: Optional[str] = None


@router.get("/contracts", response_model=List[ContractSchema])
async def list_contracts(contract_type: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    stmt = select(Contract).order_by(Contract.id.desc())
    if contract_type:
        stmt = stmt.where(Contract.contract_type == contract_type)
    result = await db.execute(stmt)
    return result.scalars().all()


@router.post("/contracts", response_model=ContractSchema)
async def create_contract(data: ContractCreate, db: AsyncSession = Depends(get_db)):
    obj = Contract(**data.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj


@router.delete("/contracts/{contract_id}")
async def delete_contract(contract_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Contract).filter(Contract.id == contract_id))
    obj = result.scalars().first()
    if obj:
        await db.delete(obj)
        await db.commit()
    return {"status": "ok"}


@router.put("/contracts/{contract_id}")
async def update_contract(contract_id: int, data: ContractCreate, db: AsyncSession = Depends(get_db)):
    """修改合同"""
    result = await db.execute(select(Contract).filter(Contract.id == contract_id))
    obj = result.scalars().first()
    if not obj:
        return {"error": "not found"}
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    await db.commit()
    return {"status": "ok"}


# ── Invoice ────────────────────────────────────
class InvoiceSchema(BaseModel):
    id: int
    invoice_no: str
    project_name: Optional[str] = None
    amount: float
    invoice_date: Optional[datetime] = None
    status: str
    remark: Optional[str] = None

    class Config:
        from_attributes = True


class InvoiceCreate(BaseModel):
    invoice_no: str
    project_name: Optional[str] = None
    amount: float = 0
    invoice_date: Optional[datetime] = None
    status: str = "pending"
    remark: Optional[str] = None


@router.get("/invoices", response_model=List[InvoiceSchema])
async def list_invoices(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Invoice).order_by(Invoice.id.desc()))
    return result.scalars().all()


@router.post("/invoices", response_model=InvoiceSchema)
async def create_invoice(data: InvoiceCreate, db: AsyncSession = Depends(get_db)):
    obj = Invoice(**data.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj


@router.put("/invoices/{invoice_id}")
async def update_invoice(invoice_id: int, data: InvoiceCreate, db: AsyncSession = Depends(get_db)):
    """修改发票"""
    result = await db.execute(select(Invoice).filter(Invoice.id == invoice_id))
    obj = result.scalars().first()
    if not obj:
        return {"error": "not found"}
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    await db.commit()
    return {"status": "ok"}


# ── Supply Claims ──────────────────────────────
class SupplyClaimSchema(BaseModel):
    id: int
    applicant_id: str
    supply_name: str
    quantity: int
    status: str
    remark: Optional[str] = None

    class Config:
        from_attributes = True


class SupplyClaimCreate(BaseModel):
    applicant_id: str = "U001"
    supply_name: str
    quantity: int = 1
    remark: Optional[str] = None


@router.get("/supply-claims", response_model=List[SupplyClaimSchema])
async def list_supply_claims(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SupplyClaim).order_by(SupplyClaim.id.desc()))
    return result.scalars().all()


@router.post("/supply-claims", response_model=SupplyClaimSchema)
async def create_supply_claim(data: SupplyClaimCreate, db: AsyncSession = Depends(get_db)):
    obj = SupplyClaim(**data.model_dump())
    db.add(obj)
    await db.commit()
    await db.refresh(obj)
    return obj


@router.post("/supply-claims/{claim_id}/action")
async def action_supply_claim(claim_id: int, body: dict, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SupplyClaim).filter(SupplyClaim.id == claim_id))
    obj = result.scalars().first()
    if obj:
        obj.status = body.get("action", "APPROVED")
        await db.commit()
    return {"status": "ok"}
