import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, Briefcase, Settings, Box, ChevronRight,
    Car, FileText, FileSignature, Receipt, CheckSquare, Users, Building, Lock, FileBox, FileArchive, UserSquare
} from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

interface MenuItem {
    name: string;
    path: string;
    icon: React.ReactNode;
    children?: { name: string; path: string; icon?: React.ReactNode }[];
}

const menuItems: MenuItem[] = [
    { name: '工作台', path: '/', icon: <LayoutDashboard size={18} /> },
    {
        name: '综合事务', path: '/affairs-parent', icon: <Box size={18} />,
        children: [
            { name: '用品管理', path: '/affairs/supplies', icon: <FileBox size={16} /> },
            { name: '用品申领', path: '/affairs/supplies-claim', icon: <CheckSquare size={16} /> },
            { name: '车辆管理', path: '/affairs/vehicles', icon: <Car size={16} /> },
            { name: '报销管理', path: '/affairs/reimbursement', icon: <Receipt size={16} /> },
        ]
    },
    {
        name: '项目管理', path: '/project-parent', icon: <Briefcase size={18} />,
        children: [
            { name: '项目清单', path: '/project', icon: <Briefcase size={16} /> },
            { name: '收款合同管理', path: '/project/contracts-in', icon: <FileText size={16} /> },
            { name: '付款合同管理', path: '/project/contracts-out', icon: <FileSignature size={16} /> },
            { name: '开票管理', path: '/project/invoices', icon: <FileArchive size={16} /> },
        ]
    },
    {
        name: '客户管理', path: '/customer-parent', icon: <Users size={18} />,
        children: [
            { name: '客户列表', path: '/customer/list', icon: <UserSquare size={16} /> },
        ]
    },
    {
        name: '公司管理', path: '/config-parent', icon: <Building size={18} />,
        children: [
            { name: '流程审批管理', path: '/config/workflow', icon: <Settings size={16} /> },
            { name: '部门管理', path: '/config/departments', icon: <Building size={16} /> },
            { name: '人员管理', path: '/config/users', icon: <Users size={16} /> },
            { name: '权限管理', path: '/config/permissions', icon: <Lock size={16} /> },
        ]
    },
];

const Sidebar: React.FC = () => {
    const location = useLocation();

    // Check if any child route is active to keep parent open
    const isParentActive = (item: MenuItem) => {
        if (item.path === '/' && location.pathname === '/') return true;
        if (item.path !== '/' && location.pathname.startsWith(item.path)) return true;
        if (item.children) {
            return item.children.some(child => location.pathname.startsWith(child.path));
        }
        return false;
    };

    return (
        <div className="w-64 bg-slate-950 text-slate-400 flex flex-col h-full shrink-0 shadow-xl z-10 transition-all overflow-y-auto no-scrollbar">
            <div className="p-6 flex items-center gap-3 sticky top-0 bg-slate-950 z-20">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 text-white font-bold text-sm">OA</div>
                <div className="flex flex-col">
                    <span className="text-slate-100 font-bold tracking-tight leading-none text-base">系统</span>
                    <span className="text-[10px] text-slate-500 font-medium uppercase mt-1">Workspace</span>
                </div>
            </div>

            <nav className="flex-1 px-3 space-y-1 pb-6 relative z-10">
                {menuItems.map((item) => (
                    item.children ? (
                        <Collapsible key={item.name} defaultOpen={isParentActive(item)} className="space-y-1">
                            <CollapsibleTrigger asChild>
                                <button className={cn(
                                    "w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group text-sm font-medium",
                                    isParentActive(item) ? "bg-slate-900 text-slate-200" : "hover:bg-slate-900/50 hover:text-slate-200"
                                )}>
                                    <div className="flex items-center gap-3">
                                        <span className={cn("transition-colors duration-200", isParentActive(item) ? "text-primary" : "text-slate-500 group-hover:text-primary")}>
                                            {item.icon}
                                        </span>
                                        <span>{item.name}</span>
                                    </div>
                                    <ChevronRight size={14} className={cn(
                                        "transition-transform duration-200 text-slate-500 group-hover:text-slate-300",
                                        isParentActive(item) && "rotate-90 text-slate-300"
                                    )} />
                                </button>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="space-y-1 pl-9 pr-1 mt-1 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-top-2 data-[state=open]:slide-in-from-top-2">
                                {item.children.map(child => (
                                    <NavLink
                                        key={child.path}
                                        to={child.path}
                                        className={({ isActive }) => cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-md transition-all duration-200 text-xs",
                                            isActive ? "bg-primary/10 text-primary font-medium" : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
                                        )}
                                    >
                                        {child.name}
                                    </NavLink>
                                ))}
                            </CollapsibleContent>
                        </Collapsible>
                    ) : (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => cn(
                                "flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group text-sm font-medium",
                                isActive ? "bg-primary/10 text-primary" : "hover:bg-slate-900/50 hover:text-slate-200 text-slate-400"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <span className={cn("transition-colors duration-200", location.pathname === item.path ? "text-primary" : "text-slate-500 group-hover:text-primary")}>
                                    {item.icon}
                                </span>
                                <span>{item.name}</span>
                            </div>
                        </NavLink>
                    )
                ))}
            </nav>
        </div>
    );
};

export default Sidebar;

