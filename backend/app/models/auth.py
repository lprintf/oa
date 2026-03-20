from typing import List, Optional
from sqlalchemy import String, ForeignKey, Table, Column, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .base import Base

# Association table for User-Role (N:M)
user_roles = Table(
    "user_roles",
    Base.metadata,
    Column("user_id", String(50), ForeignKey("users.id"), primary_key=True),
    Column("role_id", String(50), ForeignKey("roles.id"), primary_key=True),
)

# Association table for Role-Permission (N:M)
role_permissions = Table(
    "role_permissions",
    Base.metadata,
    Column("role_id", String(50), ForeignKey("roles.id"), primary_key=True),
    Column("permission_id", String(50), ForeignKey("permissions.id"), primary_key=True),
)

class Department(Base):
    __tablename__ = "departments"

    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    parent_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("departments.id"))

    # To get children:
    children: Mapped[List["Department"]] = relationship("Department", backref="parent", remote_side=[id])

class User(Base):
    __tablename__ = "users"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    email: Mapped[str] = mapped_column(String(100), unique=True)
    name: Mapped[str] = mapped_column(String(100))
    department_id: Mapped[Optional[str]] = mapped_column(String(50), ForeignKey("departments.id"))
    
    roles: Mapped[List["Role"]] = relationship(secondary=user_roles, back_populates="users")
    department: Mapped[Optional["Department"]] = relationship("Department")

class Role(Base):
    __tablename__ = "roles"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    description: Mapped[Optional[str]] = mapped_column(String(200))
    
    users: Mapped[List["User"]] = relationship(secondary=user_roles, back_populates="roles")
    permissions: Mapped[List["Permission"]] = relationship(secondary=role_permissions, back_populates="roles")

class Permission(Base):
    __tablename__ = "permissions"
    
    id: Mapped[str] = mapped_column(String(50), primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    module: Mapped[str] = mapped_column(String(50)) # e.g., project, affairs
    
    roles: Mapped[List["Role"]] = relationship(secondary=role_permissions, back_populates="permissions")
