from datetime import date
from typing import Optional, List
from sqlalchemy import String, Date, Text, ForeignKey, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .base import Base

class Customer(Base):
    __tablename__ = "customers"
    
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    contact_person: Mapped[Optional[str]] = mapped_column(String(50))
    phone: Mapped[Optional[str]] = mapped_column(String(20))
    
    projects: Mapped[List["Project"]] = relationship("Project", back_populates="customer")

class Project(Base):
    __tablename__ = "projects"
    
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    code: Mapped[str] = mapped_column(String(50), unique=True)
    customer_id: Mapped[int] = mapped_column(ForeignKey("customers.id"))
    supervisor_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("users.id"))
    participants: Mapped[Optional[List[str]]] = mapped_column(JSON) # List of user names or IDs
    
    start_date: Mapped[date] = mapped_column(Date)
    end_date: Mapped[Optional[date]] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(20), default="planning") # planning, in_progress, completed
    description: Mapped[Optional[str]] = mapped_column(Text)

    customer: Mapped["Customer"] = relationship("Customer", back_populates="projects")
    supervisor: Mapped[Optional["app.models.auth.User"]] = relationship("User", foreign_keys=[supervisor_id])
