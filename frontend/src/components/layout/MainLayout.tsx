import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

// Dashboard
import Dashboard from '@/pages/dashboard';

// 综合事务
import AffairsPage from '@/pages/affairs';
import SuppliesPage from '@/pages/affairs/supplies';
import SuppliesClaimPage from '@/pages/affairs/supplies-claim';
import VehiclesPage from '@/pages/affairs/vehicles';
import ReimbursementPage from '@/pages/affairs/reimbursement';

// 项目管理
import ProjectList from '@/pages/project';
import ContractsInPage from '@/pages/project/contracts-in';
import ContractsOutPage from '@/pages/project/contracts-out';
import InvoicesPage from '@/pages/project/invoices';

// 客户管理
import CustomerListPage from '@/pages/customer/list';

// 公司管理
import ConfigPage from '@/pages/config';
import WorkflowPage from '@/pages/config/workflow';
import DepartmentsPage from '@/pages/config/departments';
import UsersPage from '@/pages/config/users';
import PermissionsPage from '@/pages/config/permissions';

const MainLayout: React.FC = () => {
    return (
        <div className="flex h-screen bg-background overflow-hidden font-sans">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <main className="flex-1 overflow-y-auto bg-muted/30">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />

                        {/* 综合事务 */}
                        <Route path="/affairs" element={<AffairsPage />} />
                        <Route path="/affairs/supplies" element={<SuppliesPage />} />
                        <Route path="/affairs/supplies-claim" element={<SuppliesClaimPage />} />
                        <Route path="/affairs/vehicles" element={<VehiclesPage />} />
                        <Route path="/affairs/reimbursement" element={<ReimbursementPage />} />

                        {/* 项目管理 */}
                        <Route path="/project" element={<ProjectList />} />
                        <Route path="/project/contracts-in" element={<ContractsInPage />} />
                        <Route path="/project/contracts-out" element={<ContractsOutPage />} />
                        <Route path="/project/invoices" element={<InvoicesPage />} />

                        {/* 客户管理 */}
                        <Route path="/customer/list" element={<CustomerListPage />} />

                        {/* 公司管理 */}
                        <Route path="/config" element={<ConfigPage />} />
                        <Route path="/config/workflow" element={<WorkflowPage />} />
                        <Route path="/config/departments" element={<DepartmentsPage />} />
                        <Route path="/config/users" element={<UsersPage />} />
                        <Route path="/config/permissions" element={<PermissionsPage />} />

                        <Route path="*" element={<div className="p-6 text-center text-muted-foreground">404 - 页面未找到</div>} />
                    </Routes>
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
