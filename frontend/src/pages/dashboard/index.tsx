import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, FileSignature, UserSquare, Car, Receipt, FileBox, Bell, AlertCircle } from 'lucide-react';

interface SummaryData {
    project_count: number;
    contract_count: number;
    customer_count: number;
    vehicle_request_count: number;
    reimbursement_count: number;
    supply_count: number;
    pending_tasks: number;
}

const Dashboard: React.FC = () => {
    const [summary, setSummary] = useState<SummaryData | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetch('/api/dashboard/summary')
            .then(res => res.json())
            .then(data => { setSummary(data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    const stats = [
        { label: '项目概览', key: 'project_count' as const, icon: <Briefcase size={24} className="text-white" />, color: 'bg-emerald-500', path: '/project' },
        { label: '合同管理', key: 'contract_count' as const, icon: <FileSignature size={24} className="text-white" />, color: 'bg-blue-500', path: '/project/contracts-in' },
        { label: '客户列表', key: 'customer_count' as const, icon: <UserSquare size={24} className="text-white" />, color: 'bg-indigo-500', path: '/customer/list' },
        { label: '用车申请', key: 'vehicle_request_count' as const, icon: <Car size={24} className="text-white" />, color: 'bg-orange-400', path: '/affairs/vehicles' },
        { label: '报销管理', key: 'reimbursement_count' as const, icon: <Receipt size={24} className="text-white" />, color: 'bg-cyan-500', path: '/affairs/reimbursement' },
        { label: '用品申请', key: 'supply_count' as const, icon: <FileBox size={24} className="text-white" />, color: 'bg-purple-500', path: '/affairs/supplies' },
    ];

    const pendingCount = summary?.pending_tasks ?? 0;

    return (
        <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {stats.map((stat, i) => (
                    <div
                        key={i}
                        onClick={() => navigate(stat.path)}
                        className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all cursor-pointer hover:border-primary/30 group"
                    >
                        <div className="space-y-1 block">
                            <div className="text-[13px] text-slate-500 group-hover:text-primary transition-colors">{stat.label}</div>
                            <div className="text-2xl font-semibold text-slate-800 leading-none">
                                {loading ? '-' : (summary ? summary[stat.key] : 0)}
                            </div>
                        </div>
                        <div className={`p-3 rounded-md shadow-sm flex items-center justify-center ${stat.color} group-hover:scale-105 transition-transform`}>
                            {stat.icon}
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-6">
                <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
                    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                        <h3 className="font-semibold text-slate-800 text-base flex items-center gap-2">
                            <Bell size={18} className="text-primary" />
                            待处理事务
                            {pendingCount > 0 && (
                                <span className="ml-2 px-2 py-0.5 text-xs bg-red-50 text-red-600 rounded-full font-medium">
                                    {pendingCount}
                                </span>
                            )}
                        </h3>
                    </div>
                    {pendingCount === 0 ? (
                        <div className="flex flex-col items-center justify-center p-20 text-center h-[300px]">
                            <div className="w-48 h-32 mb-6 pointer-events-none opacity-80">
                                <svg className="w-full h-full text-slate-200" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"></path>
                                </svg>
                            </div>
                            <p className="text-slate-500 text-sm">暂无待处理事务，太棒了！所有事务都已处理完成。</p>
                        </div>
                    ) : (
                        <div className="p-6 space-y-3">
                            <div
                                onClick={() => navigate('/affairs/reimbursement')}
                                className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:border-primary/30 hover:bg-primary/5 cursor-pointer transition-all"
                            >
                                <AlertCircle size={18} className="text-orange-500" />
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-slate-700">待审批报销单</p>
                                    <p className="text-xs text-slate-400">有报销申请等待您的审批处理</p>
                                </div>
                                <span className="text-xs px-2 py-1 bg-orange-50 text-orange-600 rounded-full">待处理</span>
                            </div>
                            <div
                                onClick={() => navigate('/affairs/vehicles')}
                                className="flex items-center gap-3 p-3 rounded-lg border border-slate-100 hover:border-primary/30 hover:bg-primary/5 cursor-pointer transition-all"
                            >
                                <AlertCircle size={18} className="text-blue-500" />
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-slate-700">待审批用车申请</p>
                                    <p className="text-xs text-slate-400">有用车申请等待您的审批处理</p>
                                </div>
                                <span className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-full">待处理</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
