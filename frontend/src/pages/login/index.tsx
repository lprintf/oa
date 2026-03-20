import React from 'react';
import { authApi } from '@/api/auth';

const LoginPage: React.FC = () => {
    const handleLogin = (role: 'admin' | 'project_manager' | 'staff') => {
        authApi.mockLogin(role);
        window.location.href = '/';
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
            <div className="p-8 bg-white rounded-lg shadow-md w-96">
                <h1 className="text-2xl font-bold mb-6 text-center text-slate-800">OA 办公管理系统</h1>
                <p className="text-sm text-slate-500 mb-8 text-center">(临时登录页 - 开发调试用)</p>

                <div className="space-y-4">
                    <button
                        onClick={() => handleLogin('admin')}
                        className="w-full py-2 px-4 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
                    >
                        以系统管理员登录
                    </button>
                    <button
                        onClick={() => handleLogin('project_manager')}
                        className="w-full py-2 px-4 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                    >
                        以项目经理登录
                    </button>
                    <button
                        onClick={() => handleLogin('staff')}
                        className="w-full py-2 px-4 bg-slate-600 text-white rounded hover:bg-slate-700 transition"
                    >
                        以普通员工登录
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
