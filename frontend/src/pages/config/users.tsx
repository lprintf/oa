import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Eye, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface UserItem {
    id: string; email: string; name: string; department_id: string | null; department_name: string | null; roles: string[];
}

interface Department { id: string; name: string; }

const UsersPage: React.FC = () => {
    const [users, setUsers] = useState<UserItem[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [editItem, setEditItem] = useState<UserItem | null>(null);
    const [detailOpen, setDetailOpen] = useState<UserItem | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({ id: '', email: '', name: '', department_id: '' });

    const fetchData = useCallback(() => {
        setLoading(true);
        Promise.all([
            fetch('/api/org/users').then(r => r.json()),
            fetch('/api/org/departments').then(r => r.json()),
        ]).then(([u, d]) => {
            setUsers(u);
            const flat: Department[] = [];
            const walk = (deps: any[]) => deps.forEach((dep: any) => { flat.push({ id: dep.id, name: dep.name }); walk(dep.children || []); });
            walk(d);
            setDepartments(flat);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const resetForm = () => setFormData({ id: '', email: '', name: '', department_id: '' });

    const handleCreate = async () => {
        if (!formData.id || !formData.name || !formData.email) return;
        setSubmitting(true);
        try {
            await fetch('/api/org/users', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, department_id: formData.department_id || null }),
            });
            setCreateOpen(false); resetForm(); fetchData();
        } finally { setSubmitting(false); }
    };

    const handleEdit = (u: UserItem) => {
        setEditItem(u);
        setFormData({ id: u.id, email: u.email, name: u.name, department_id: u.department_id || '' });
    };

    const handleUpdate = async () => {
        if (!editItem || !formData.name || !formData.email) return;
        setSubmitting(true);
        try {
            await fetch(`/api/org/users/${editItem.id}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, department_id: formData.department_id || null }),
            });
            setEditItem(null); resetForm(); fetchData();
        } finally { setSubmitting(false); }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`确定要删除人员 "${name}" (${id}) 吗？此操作不可恢复。`)) return;
        await fetch(`/api/org/users/${id}`, { method: 'DELETE' });
        fetchData();
    };

    const filtered = users.filter(u => !searchQuery || u.name.includes(searchQuery) || u.email.includes(searchQuery));

    const renderForm = () => (
        <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>工号 *</Label><Input value={formData.id} onChange={e => setFormData(f => ({ ...f, id: e.target.value }))} placeholder="如 U006" disabled={!!editItem} /></div>
                <div className="space-y-2"><Label>姓名 *</Label><Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="员工姓名" /></div>
            </div>
            <div className="space-y-2"><Label>邮箱 *</Label><Input type="email" value={formData.email} onChange={e => setFormData(f => ({ ...f, email: e.target.value }))} placeholder="email@company.com" /></div>
            <div className="space-y-2">
                <Label>所属部门</Label>
                <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.department_id} onChange={e => setFormData(f => ({ ...f, department_id: e.target.value }))}>
                    <option value="">未分配</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
            </div>
        </div>
    );

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">人员管理</h1>
                    <p className="text-sm text-muted-foreground">管理企业员工账号及权限分配。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={o => { setCreateOpen(o); if (!o) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Plus className="h-4 w-4" /> 新增人员</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[450px]">
                        <DialogHeader><DialogTitle>新增人员</DialogTitle><DialogDescription>创建企业员工账号。</DialogDescription></DialogHeader>
                        {renderForm()}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting || !formData.id || !formData.name || !formData.email}>{submitting ? '创建中...' : '确认创建'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="搜索姓名/邮箱..." className="pl-9 bg-white border-slate-200" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>人员列表</CardTitle>
                    <CardDescription>管理所有系统用户。共 {users.length} 人。</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader><TableRow>
                            <TableHead>工号</TableHead><TableHead>姓名</TableHead><TableHead>账号/邮箱</TableHead><TableHead>所属部门</TableHead><TableHead>关联角色</TableHead><TableHead className="text-right">操作</TableHead>
                        </TableRow></TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground"><div className="flex items-center justify-center gap-2"><div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />加载中...</div></TableCell></TableRow>
                            ) : filtered.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">{searchQuery ? '没有找到匹配的记录' : '暂无人员数据'}</TableCell></TableRow>
                            ) : filtered.map(user => (
                                <TableRow key={user.id} className="hover:bg-slate-50/50">
                                    <TableCell className="font-mono text-xs text-slate-500">{user.id}</TableCell>
                                    <TableCell className="font-medium">{user.name}</TableCell>
                                    <TableCell className="text-sm">{user.email}</TableCell>
                                    <TableCell>
                                        {user.department_name ? (
                                            <Badge variant="outline" className="text-xs">{user.department_name}</Badge>
                                        ) : <span className="text-xs text-muted-foreground">-</span>}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-1 flex-wrap">
                                            {user.roles.length > 0 ? user.roles.map(r => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>) : <span className="text-xs text-muted-foreground">-</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1">
                                            <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => setDetailOpen(user)}><Eye className="h-3.5 w-3.5" /> 详情</Button>
                                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:bg-blue-50" onClick={() => handleEdit(user)}><Pencil className="h-3.5 w-3.5" /> 修改</Button>
                                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive hover:bg-red-50" onClick={() => handleDelete(user.id, user.name)}><Trash2 className="h-3.5 w-3.5" /> 删除</Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Detail Dialog */}
            <Dialog open={!!detailOpen} onOpenChange={o => !o && setDetailOpen(null)}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader><DialogTitle>人员详情</DialogTitle></DialogHeader>
                    {detailOpen && (
                        <div className="space-y-4 py-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div><p className="text-xs text-muted-foreground mb-1">工号</p><p className="font-mono text-sm">{detailOpen.id}</p></div>
                                <div><p className="text-xs text-muted-foreground mb-1">姓名</p><p className="font-medium">{detailOpen.name}</p></div>
                            </div>
                            <div><p className="text-xs text-muted-foreground mb-1">邮箱</p><p className="text-sm">{detailOpen.email}</p></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><p className="text-xs text-muted-foreground mb-1">所属部门</p><p className="text-sm">{detailOpen.department_name || '未分配'}</p></div>
                                <div>
                                    <p className="text-xs text-muted-foreground mb-1">关联角色</p>
                                    <div className="flex gap-1 flex-wrap">{detailOpen.roles.length > 0 ? detailOpen.roles.map(r => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>) : <span className="text-xs text-muted-foreground">无</span>}</div>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter><Button variant="outline" onClick={() => setDetailOpen(null)}>关闭</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={!!editItem} onOpenChange={o => { if (!o) { setEditItem(null); resetForm(); } }}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader><DialogTitle>修改人员</DialogTitle><DialogDescription>修改人员 {editItem?.name} ({editItem?.id}) 的信息。</DialogDescription></DialogHeader>
                    {renderForm()}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setEditItem(null); resetForm(); }}>取消</Button>
                        <Button onClick={handleUpdate} disabled={submitting || !formData.name || !formData.email}>{submitting ? '保存中...' : '保存修改'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default UsersPage;
