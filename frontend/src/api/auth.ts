export interface User {
    user_id: string;
    user_email: string;
    user_name: string;
    role: 'admin' | 'project_manager' | 'staff';
}

// 模拟本地存储中的用户信息（对应网关预期注入的 Header）
const STORAGE_KEY = 'oa_mock_user';

export const authApi = {
    getUser: async (): Promise<User | null> => {
        // 本地开发模式：从 localStorage 读取 mock 数据
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            return JSON.parse(stored);
        }

        // 实际生产环境：调用后端接口，后端会从网关 Header 获取
        try {
            const response = await fetch('/api/auth/user');
            if (response.ok) {
                return response.json();
            }
        } catch (e) {
            console.error('Failed to fetch user', e);
        }
        return null;
    },

    mockLogin: (role: User['role']) => {
        const mockUsers: Record<User['role'], User> = {
            admin: { user_id: '1', user_name: '系统管理员', user_email: 'admin@example.com', role: 'admin' },
            project_manager: { user_id: '2', user_name: '项目经理', user_email: 'pm@example.com', role: 'project_manager' },
            staff: { user_id: '3', user_name: '普通员工', user_email: 'staff@example.com', role: 'staff' },
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mockUsers[role]));
    },

    logout: () => {
        localStorage.removeItem(STORAGE_KEY);
    }
};
