"""
Database initialization script.
Drops all tables, recreates them, and seeds with demo data.

Usage:
    docker compose exec api uv run python -m tests.init_db
"""
import asyncio
from app.core.database import engine, Base, AsyncSessionLocal
from app.models.auth import User, Role, Department, Permission, user_roles
from app.models.project import Project, Customer
from app.models.affairs import Supply, Vehicle, Reimbursement, VehicleRequest, ApprovalLog
from datetime import date, datetime, timedelta


async def init_db():
    print("🗑️  Dropping all tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

    print("🏗️  Creating all tables...")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    print("🌱  Seeding data...")
    async with AsyncSessionLocal() as db:
        async with db.begin():
            # ── Roles ──
            admin_role = Role(id="admin", name="系统管理员", description="拥有所有权限")
            pm_role = Role(id="pm", name="项目经理", description="管理项目与审批事务")
            emp_role = Role(id="employee", name="普通员工", description="基础业务操作")
            db.add_all([admin_role, pm_role, emp_role])

            # ── Departments ──
            root_dept = Department(id="D001", name="柏瀚科技")
            dev_dept = Department(id="D002", name="研发中心", parent_id="D001")
            admin_dept = Department(id="D003", name="总经办", parent_id="D001")
            finance_dept = Department(id="D004", name="财务部", parent_id="D001")
            sales_dept = Department(id="D005", name="市场销售部", parent_id="D001")
            db.add_all([root_dept, dev_dept, admin_dept, finance_dept, sales_dept])

            # ── Users ──
            admin_user = User(id="U001", email="admin@example.com", name="系统管理员", department_id="D003")
            admin_user.roles.append(admin_role)

            pm_user = User(id="U002", email="pm@example.com", name="张明", department_id="D002")
            pm_user.roles.append(pm_role)

            dev_user = User(id="U003", email="dev@example.com", name="李强", department_id="D002")
            dev_user.roles.append(emp_role)

            finance_user = User(id="U004", email="finance@example.com", name="王芳", department_id="D004")
            finance_user.roles.append(emp_role)

            sales_user = User(id="U005", email="sales@example.com", name="赵丽", department_id="D005")
            sales_user.roles.append(emp_role)

            db.add_all([admin_user, pm_user, dev_user, finance_user, sales_user])

            # ── Customers ──
            c1 = Customer(name="深圳华为技术有限公司", contact_person="刘总", phone="0755-12345678")
            c2 = Customer(name="北京字节跳动科技有限公司", contact_person="陈经理", phone="010-87654321")
            c3 = Customer(name="杭州阿里巴巴集团", contact_person="马总", phone="0571-11223344")
            db.add_all([c1, c2, c3])
            await db.flush()  # Get IDs

            # ── Projects ──
            p1 = Project(
                name="智慧园区管理平台", code="BH-2024-001",
                customer_id=c1.id, supervisor_id="U002",
                participants=["张明", "李强"],
                start_date=date(2024, 3, 1), end_date=date(2024, 12, 31),
                status="in_progress", description="为华为打造智慧园区一体化管理系统。"
            )
            p2 = Project(
                name="数据中台建设项目", code="BH-2024-002",
                customer_id=c2.id, supervisor_id="U002",
                participants=["张明", "李强", "王芳"],
                start_date=date(2024, 6, 1),
                status="planning", description="字节跳动数据中台基础架构建设。"
            )
            p3 = Project(
                name="供应链金融系统", code="BH-2024-003",
                customer_id=c3.id, supervisor_id="U002",
                participants=["赵丽"],
                start_date=date(2024, 1, 15), end_date=date(2024, 6, 30),
                status="completed", description="阿里巴巴供应链金融风控系统。"
            )
            db.add_all([p1, p2, p3])

            # ── Supplies ──
            db.add_all([
                Supply(name="A4 打印纸", category="办公耗材", unit="箱", stock=50),
                Supply(name="签字笔", category="书写工具", unit="支", stock=200),
                Supply(name="文件袋", category="办公用品", unit="个", stock=100),
                Supply(name="订书钉", category="办公耗材", unit="盒", stock=80),
            ])

            # ── Vehicles ──
            v1 = Vehicle(plate_number="京A88888", model="奥迪 A6L", status="available")
            v2 = Vehicle(plate_number="京A99999", model="丰田 埃尔法", status="in_use")
            db.add_all([v1, v2])
            await db.flush()

            # ── VehicleRequests ──
            vr1 = VehicleRequest(
                applicant_id="U003", vehicle_id=v2.id,
                start_time=datetime.now(), end_time=datetime.now() + timedelta(hours=4),
                reason="接送客户参观公司", status="APPROVED"
            )
            vr2 = VehicleRequest(
                applicant_id="U005", vehicle_id=v1.id,
                start_time=datetime.now() + timedelta(days=1), end_time=datetime.now() + timedelta(days=1, hours=3),
                reason="外出拜访新客户", status="PENDING"
            )
            db.add_all([vr1, vr2])

            # ── Reimbursements ──
            db.add_all([
                Reimbursement(title="出差北京差旅费", amount=3500.00, applicant_id="U002", status="APPROVED", remark="技术交流会"),
                Reimbursement(title="项目招待餐费", amount=680.50, applicant_id="U003", status="PENDING", remark="客户接待"),
                Reimbursement(title="办公设备采购", amount=12800.00, applicant_id="U004", status="PENDING", remark="显示器+键盘鼠标"),
                Reimbursement(title="团队建设活动", amount=2200.00, applicant_id="U002", status="REJECTED", remark="部门聚餐"),
            ])

    print("✅  Database initialized successfully!")
    print("   - 3 Roles, 5 Departments, 5 Users")
    print("   - 3 Customers, 3 Projects")
    print("   - 4 Supplies, 2 Vehicles, 2 VehicleRequests")
    print("   - 4 Reimbursements")


if __name__ == "__main__":
    asyncio.run(init_db())
