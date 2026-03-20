import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Settings, Eye, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface RoleItem {
    id: string; name: string; description: string | null;
}

const PERMISSION_MODULES = [
    { module: '项目管理', perms: ['查看项目', '创建项目', '编辑项目', '删除项目'] },
    { module: '合同管理', perms: ['查看合同', '创建合同', '编辑合同', '删除合同'] },
    { module: '综合事务', perms: ['报销申请', '报销审批', '用车申请', '用车审批', '用品申领', '用品审批'] },
    { module: '客户管理', perms: ['查看客户', '创建客户', '编辑客户', '删除客户'] },
    { module: '人员管理', perms: ['查看人员', '新增人员', '编辑人员'] },
    { module: '系统配置', perms: ['角色管理', '部门管理', '流程管理'] },
];

const PermissionsPage: React.FC = () => {
    const [roles, setRoles] = useState<RoleItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [configOpen, setConfigOpen] = useState<RoleItem | null>(null);
    const [detailOpen, setDetailOpen] = useState<RoleItem | null>(null);
    const [editItem, setEditItem] = useState<RoleItem | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({ id: '', name: '', description: '' });
    const [checkedPerms, setCheckedPerms] = useState<Record<string, boolean>>({});

    const fetchRoles = useCallback(() => {
        setLoading(true);
        fetch('/api/org/roles').then(r => r.json()).then(data => { setRoles(data); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    useEffect(() => { fetchRoles(); }, [fetchRoles]);

    const resetForm = () => setFormData({ id: '', name: '', description: '' });

    const handleCreate = async () => {
        if (!formData.id || !formData.name) return;
        setSubmitting(true);
        try {
            await fetch('/api/org/roles', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            setCreateOpen(false); resetForm(); fetchRoles();
        } finally { setSubmitting(false); }
    };

    const handleEdit = (r: RoleItem) => {
        setEditItem(r);
        setFormData({ id: r.id, name: r.name, description: r.description || '' });
    };

    const handleUpdate = async () => {
        if (!editItem || !formData.name) return;
        setSubmitting(true);
        try {
            await fetch(`/api/org/roles/${editItem.id}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            setEditItem(null); resetForm(); fetchRoles();
        } finally { setSubmitting(false); }
    };

    const handleDelete = async (id: string) => {
        if (!confirm(`确定要删除角色 "${id}" 吗？`)) return;
        await fetch(`/api/org/roles/${id}`, { method: 'DELETE' });
        fetchRoles();
    };

    const handleOpenConfig = (role: RoleItem) => {
        // Initialize checked perms (admin gets all, others get subset)
        const perms: Record<string, boolean> = {};
        PERMISSION_MODULES.forEach(m => m.perms.forEach(p => {
            const key = `${m.module}:${p}`;
            if (role.id === 'admin') perms[key] = true;
            else if (role.id === 'pm') perms[key] = p.includes('查看') || p.includes('创建') || p.includes('编辑') || p.includes('申请') || p.includes('审批') || m.module === '项目管理';
            else perms[key] = p.includes('查看') || p.includes('申请') || p.includes('申领');
        }));
        setCheckedPerms(perms);
        setConfigOpen(role);
    };

    const togglePerm = (key: string) => {
        setCheckedPerms(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const toggleModule = (module: string, perms: string[]) => {
        const keys = perms.map(p => `${module}:${p}`);
        const allChecked = keys.every(k => checkedPerms[k]);
        const newPerms = { ...checkedPerms };
        keys.forEach(k => { newPerms[k] = !allChecked; });
        setCheckedPerms(newPerms);
    };

    const filtered = roles.filter(r => !searchQuery || r.name.includes(searchQuery) || r.id.includes(searchQuery));

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">权限管理</h1>
                    <p className="text-sm text-muted-foreground">定义系统角色及其对应的功能权限。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Plus className="h-4 w-4" /> 新建角色</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[420px]">
                        <DialogHeader>
                            <DialogTitle>新建角色</DialogTitle>
                            <DialogDescription>创建新的系统角色并分配权限。</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2"><Label>角色编码 *</Label><Input value={formData.id} onChange={e => setFormData(f => ({ ...f, id: e.target.value }))} placeholder="如 auditor" /></div>
                                <div className="space-y-2"><Label>角色名称 *</Label><Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="如 审计员" /></div>
                            </div>
                            <div className="space-y-2"><Label>角色描述</Label><textarea className="w-full min-h-[60px] rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none" value={formData.description} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} placeholder="描述角色的职责范围..." /></div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting || !formData.id || !formData.name}>{submitting ? '创建中...' : '确认创建'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Summary stats */}
            <div className="grid grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-indigo-50 to-white border-indigo-100">
                    <CardContent className="pt-4 pb-3">
                        <p className="text-xs text-indigo-600 font-medium">角色总数</p>
                        <p className="text-2xl font-bold text-indigo-700">{roles.length}</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100">
                    <CardContent className="pt-4 pb-3">
                        <p className="text-xs text-emerald-600 font-medium">权限模块</p>
                        <p className="text-2xl font-bold text-emerald-700">{PERMISSION_MODULES.length}</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-amber-50 to-white border-amber-100">
                    <CardContent className="pt-4 pb-3">
                        <p className="text-xs text-amber-600 font-medium">权限项总计</p>
                        <p className="text-2xl font-bold text-amber-700">{PERMISSION_MODULES.reduce((s, m) => s + m.perms.length, 0)}</p>
                    </CardContent>
                </Card>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="搜索角色名称/编码..." className="pl-9 bg-white border-slate-200" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>角色权限列表</CardTitle>
                    <CardDescription>管理不同角色的系统权限。</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader><TableRow>
                            <TableHead>角色名称</TableHead><TableHead>编码</TableHead><TableHead>描述</TableHead><TableHead>权限数</TableHead><TableHead className="text-right">操作</TableHead>
                        </TableRow></TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground"><div className="flex items-center justify-center gap-2"><div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />加载中...</div></TableCell></TableRow>
                            ) : filtered.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">{searchQuery ? '没有找到匹配的角色' : '暂无角色数据'}</TableCell></TableRow>
                            ) : filtered.map(role => (
                                <TableRow key={role.id} className="hover:bg-slate-50/50 group">
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${role.id === 'admin' ? 'bg-red-500' : role.id === 'pm' ? 'bg-blue-500' : 'bg-green-500'}`} />
                                            <span className="font-medium">{role.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell><Badge variant="outline" className="font-mono text-xs">{role.id}</Badge></TableCell>
                                    <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">{role.description || '-'}</TableCell>
                                    <TableCell>
                                        <Badge className={`border-none text-xs ${role.id === 'admin' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
                                            {role.id === 'admin' ? '全部' : role.id === 'pm' ? '高' : '基础'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1">
                                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-muted-foreground hover:text-foreground" onClick={() => setDetailOpen(role)}><Eye className="h-3.5 w-3.5" /> 详情</Button>
                                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:bg-blue-50" onClick={() => handleOpenConfig(role)}><Settings className="h-3.5 w-3.5" /> 配置</Button>
                                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:bg-blue-50" onClick={() => handleEdit(role)}><Pencil className="h-3.5 w-3.5" /> 修改</Button>
                                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive hover:bg-red-50" onClick={() => handleDelete(role.id)}><Trash2 className="h-3.5 w-3.5" /> 删除</Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Detail Dialog */}
            <Dialog open={!!detailOpen} onOpenChange={open => !open && setDetailOpen(null)}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                        <DialogTitle>角色详情</DialogTitle>
                    </DialogHeader>
                    {detailOpen && (
                        <div className="space-y-4 py-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div><p className="text-xs text-muted-foreground mb-1">角色编码</p><p className="font-mono text-sm">{detailOpen.id}</p></div>
                                <div><p className="text-xs text-muted-foreground mb-1">角色名称</p><p className="font-medium">{detailOpen.name}</p></div>
                            </div>
                            <div><p className="text-xs text-muted-foreground mb-1">角色描述</p><p className="text-sm">{detailOpen.description || '暂无描述'}</p></div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDetailOpen(null)}>关闭</Button>
                        <Button onClick={() => { if (detailOpen) { handleOpenConfig(detailOpen); setDetailOpen(null); } }}>配置权限</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Permission Config Dialog */}
            <Dialog open={!!configOpen} onOpenChange={open => !open && setConfigOpen(null)}>
                <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>配置权限 — {configOpen?.name}</DialogTitle>
                        <DialogDescription>勾选需要分配给该角色的权限。</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-2">
                        {PERMISSION_MODULES.map(mod => {
                            const keys = mod.perms.map(p => `${mod.module}:${p}`);
                            const checkedCount = keys.filter(k => checkedPerms[k]).length;
                            const allChecked = checkedCount === keys.length;
                            return (
                                <div key={mod.module} className="border rounded-lg overflow-hidden">
                                    <div className="flex items-center gap-3 px-4 py-2.5 bg-slate-50 border-b cursor-pointer hover:bg-slate-100 transition-colors" onClick={() => toggleModule(mod.module, mod.perms)}>
                                        <input type="checkbox" checked={allChecked} readOnly className="rounded border-slate-300" />
                                        <span className="font-medium text-sm">{mod.module}</span>
                                        <Badge variant="outline" className="ml-auto text-xs">{checkedCount}/{keys.length}</Badge>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1 p-3">
                                        {mod.perms.map(perm => {
                                            const key = `${mod.module}:${perm}`;
                                            return (
                                                <label key={key} className="flex items-center gap-2 p-1.5 rounded hover:bg-slate-50 cursor-pointer text-sm transition-colors">
                                                    <input type="checkbox" checked={!!checkedPerms[key]} onChange={() => togglePerm(key)} className="rounded border-slate-300" />
                                                    {perm}
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfigOpen(null)}>取消</Button>
                        <Button onClick={() => { setConfigOpen(null); }}>保存配置</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Role Dialog */}
            <Dialog open={!!editItem} onOpenChange={o => { if (!o) { setEditItem(null); resetForm(); } }}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader><DialogTitle>修改角色</DialogTitle><DialogDescription>修改角色 {editItem?.id} 的信息。</DialogDescription></DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2"><Label>角色编码</Label><Input value={formData.id} disabled className="bg-slate-50" /></div>
                            <div className="space-y-2"><Label>角色名称 *</Label><Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="角色名称" /></div>
                        </div>
                        <div className="space-y-2"><Label>描述</Label><textarea className="w-full min-h-[60px] rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none" value={formData.description} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} placeholder="角色职责..." /></div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setEditItem(null); resetForm(); }}>取消</Button>
                        <Button onClick={handleUpdate} disabled={submitting || !formData.name}>{submitting ? '保存中...' : '保存修改'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default PermissionsPage;
