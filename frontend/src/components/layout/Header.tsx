import React, { useEffect, useState } from 'react';
import { Sun, Moon, Monitor, Maximize, Minimize, User as UserIcon, LogOut, Search, Bell, Settings, KeyRound } from 'lucide-react';
import { authApi, User } from '@/api/auth';
import { useTheme } from '@/components/theme-provider';
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent } from '@/components/ui/dialog';

// ─── Fullscreen hook ──────────────────────────────────────────────
function useFullscreen() {
    const [fs, setFs] = useState(false);
    useEffect(() => {
        const handler = () => setFs(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', handler);
        return () => document.removeEventListener('fullscreenchange', handler);
    }, []);
    const toggle = () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen();
    };
    return { fs, toggle };
}

// ─── Mock notifications ──────────────────────────────────────────
const MOCK_NOTIFICATIONS = [
    { id: 1, title: '系统更新通知', desc: 'v2.0 版本已发布，包含性能优化和新功能', time: '刚刚', read: false, type: 'system' },
    { id: 2, title: '合同审批', desc: '张明提交的合同 C-2024-003 待您审批', time: '5分钟前', read: false, type: 'approval' },
    { id: 3, title: '报销单审核', desc: '王芳的差旅报销单已审批通过', time: '1小时前', read: true, type: 'info' },
    { id: 4, title: '项目进度提醒', desc: '智慧园区项目距离截止日期还剩7天', time: '2小时前', read: true, type: 'warning' },
    { id: 5, title: '新成员加入', desc: '赵丽已加入市场销售部', time: '昨天', read: true, type: 'info' },
];

// ─── Search nav items ────────────────────────────────────────────
const SEARCH_ITEMS = [
    { label: '工作台', path: '/', category: '页面' },
    { label: '客户管理', path: '/customer', category: '页面' },
    { label: '项目管理', path: '/projects', category: '页面' },
    { label: '用品申领', path: '/affairs/supplies', category: '综合事务' },
    { label: '报销管理', path: '/affairs/reimbursement', category: '综合事务' },
    { label: '收入合同', path: '/projects/contracts-in', category: '项目管理' },
    { label: '支出合同', path: '/projects/contracts-out', category: '项目管理' },
    { label: '开票管理', path: '/projects/invoices', category: '项目管理' },
    { label: '流程审批', path: '/config/workflow', category: '公司管理' },
    { label: '部门管理', path: '/config/departments', category: '公司管理' },
    { label: '人员管理', path: '/config/users', category: '公司管理' },
    { label: '权限管理', path: '/config/permissions', category: '公司管理' },
    { label: '系统配置', path: '/config', category: '公司管理' },
];

const Header: React.FC = () => {
    const [user, setUser] = useState<User | null>(null);
    const { theme, setTheme } = useTheme();
    const { fs, toggle: toggleFs } = useFullscreen();

    // Notifications
    const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
    const unreadCount = notifications.filter(n => !n.read).length;
    const markAllRead = () => setNotifications(ns => ns.map(n => ({ ...n, read: true })));
    const markRead = (id: number) => setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n));

    // Search dialog
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Ctrl+K shortcut
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setSearchOpen(true);
            }
        };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, []);

    useEffect(() => { authApi.getUser().then(setUser); }, []);

    const handleLogout = () => { authApi.logout(); window.location.href = '/login'; };

    const filteredSearch = SEARCH_ITEMS.filter(item =>
        !searchQuery || item.label.toLowerCase().includes(searchQuery.toLowerCase()) || item.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const groupedSearch = filteredSearch.reduce<Record<string, typeof SEARCH_ITEMS>>((acc, item) => {
        (acc[item.category] = acc[item.category] || []).push(item);
        return acc;
    }, {});

    const handleSearchNav = (path: string) => {
        setSearchOpen(false);
        setSearchQuery('');
        window.location.href = path;
    };

    const notifTypeColor = (type: string) => {
        switch (type) {
            case 'system': return 'bg-blue-500';
            case 'approval': return 'bg-amber-500';
            case 'warning': return 'bg-orange-500';
            default: return 'bg-emerald-500';
        }
    };

    return (
        <>
            <header className="h-14 bg-card border-b border-border flex items-center justify-between px-4 sm:px-6 shrink-0 z-10 sticky top-0 transition-colors duration-200">
                {/* ─── Left: Search trigger ─── */}
                <button
                    onClick={() => setSearchOpen(true)}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                    <Search size={16} />
                    <span className="hidden sm:inline">搜索...</span>
                    <kbd className="hidden sm:inline-flex items-center gap-0.5 ml-1 px-1.5 py-0.5 text-[10px] font-mono bg-muted border border-border rounded text-muted-foreground">
                        ⌘K
                    </kbd>
                </button>

                {/* ─── Right actions ─── */}
                <div className="flex items-center gap-1 sm:gap-2">
                    {/* Theme switcher — shadcn-style dropdown with 3 options */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="relative p-2 hover:bg-accent rounded-lg transition-colors text-muted-foreground hover:text-foreground h-9 w-9 flex items-center justify-center">
                                <Sun size={18} className="absolute transition-all rotate-0 scale-100 dark:-rotate-90 dark:scale-0" />
                                <Moon size={18} className="absolute transition-all rotate-90 scale-0 dark:rotate-0 dark:scale-100" />
                                <span className="sr-only">切换主题</span>
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => setTheme('light')}>
                                <Sun size={16} /> 浅色
                                {theme === 'light' && <span className="ml-auto text-primary">✓</span>}
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => setTheme('dark')}>
                                <Moon size={16} /> 深色
                                {theme === 'dark' && <span className="ml-auto text-primary">✓</span>}
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => setTheme('system')}>
                                <Monitor size={16} /> 跟随系统
                                {theme === 'system' && <span className="ml-auto text-primary">✓</span>}
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Notification dropdown */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="p-2 hover:bg-accent rounded-lg transition-colors relative text-muted-foreground hover:text-foreground">
                                <Bell size={18} />
                                {unreadCount > 0 && (
                                    <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-rose-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center border-2 border-card">
                                        {unreadCount}
                                    </span>
                                )}
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-80 p-0">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                                <span className="font-semibold text-sm text-foreground">通知</span>
                                {unreadCount > 0 && (
                                    <button onClick={(e) => { e.stopPropagation(); markAllRead(); }} className="text-xs text-primary hover:text-primary/80 transition-colors">
                                        全部已读
                                    </button>
                                )}
                            </div>
                            <div className="max-h-80 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="py-8 text-center text-sm text-muted-foreground">暂无通知</div>
                                ) : notifications.map(n => (
                                    <div
                                        key={n.id}
                                        onClick={() => markRead(n.id)}
                                        className={`px-4 py-3 border-b border-border/50 last:border-0 cursor-pointer transition-colors hover:bg-accent ${!n.read ? 'bg-primary/5' : ''}`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${notifTypeColor(n.type)}`} />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-sm ${!n.read ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground'}`}>{n.title}</span>
                                                    {!n.read && <span className="w-1.5 h-1.5 bg-primary rounded-full shrink-0" />}
                                                </div>
                                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{n.desc}</p>
                                                <p className="text-[11px] text-muted-foreground/60 mt-1">{n.time}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="border-t border-border px-4 py-2.5">
                                <button className="w-full text-center text-xs text-primary hover:text-primary/80 transition-colors font-medium">
                                    查看全部通知
                                </button>
                            </div>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Fullscreen toggle */}
                    <button
                        onClick={toggleFs}
                        className="p-2 hover:bg-accent rounded-lg transition-colors text-muted-foreground hover:text-foreground hidden sm:flex items-center justify-center"
                        title={fs ? '退出全屏' : '全屏显示'}
                    >
                        {fs ? <Minimize size={18} /> : <Maximize size={18} />}
                    </button>

                    <div className="h-6 w-px bg-border mx-1" />

                    {/* ─── User avatar dropdown (click-based) ─── */}
                    <div className="flex items-center gap-3 pl-1">
                        <div className="text-right hidden sm:block">
                            <div className="text-sm font-semibold text-foreground leading-none">{user?.user_name || '加载中...'}</div>
                            <div className="text-[11px] text-muted-foreground font-medium mt-1 uppercase tracking-wider">{user?.role || 'USER'}</div>
                        </div>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center text-primary cursor-pointer hover:bg-primary/20 transition-colors border border-primary/20 shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background">
                                    <UserIcon size={18} />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1.5 py-1">
                                        <p className="text-sm font-semibold leading-none">{user?.user_name || '用户'}</p>
                                        <p className="text-xs text-muted-foreground">{user?.role || 'user'}</p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => window.location.href = '/config'}>
                                    <Settings size={16} /> 系统设置
                                </DropdownMenuItem>
                                <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => window.location.href = '/config/permissions'}>
                                    <KeyRound size={16} /> 权限管理
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="cursor-pointer gap-2 text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950" onClick={handleLogout}>
                                    <LogOut size={16} /> 退出登录
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>

            {/* ─── Search Dialog ─── */}
            <Dialog open={searchOpen} onOpenChange={o => { setSearchOpen(o); if (!o) setSearchQuery(''); }}>
                <DialogContent className="sm:max-w-[520px] p-0 gap-0 overflow-hidden">
                    <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
                        <Search size={18} className="text-muted-foreground shrink-0" />
                        <input
                            autoFocus
                            placeholder="搜索页面、功能..."
                            className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                        <kbd className="px-1.5 py-0.5 text-[10px] font-mono bg-muted border border-border rounded text-muted-foreground">
                            ESC
                        </kbd>
                    </div>
                    <div className="max-h-[360px] overflow-y-auto p-2">
                        {Object.keys(groupedSearch).length === 0 ? (
                            <div className="py-8 text-center text-sm text-muted-foreground">
                                没有找到匹配的结果
                            </div>
                        ) : Object.entries(groupedSearch).map(([cat, items]) => (
                            <div key={cat} className="mb-2">
                                <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">{cat}</div>
                                {items.map(item => (
                                    <button
                                        key={item.path}
                                        onClick={() => handleSearchNav(item.path)}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-md hover:bg-accent transition-colors text-left group"
                                    >
                                        <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                            <Search size={14} />
                                        </div>
                                        <span className="flex-1 font-medium">{item.label}</span>
                                        <span className="text-xs text-muted-foreground">↵</span>
                                    </button>
                                ))}
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
};

export default Header;
