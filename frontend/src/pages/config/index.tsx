import React, { useEffect, useState, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Users, Shield, Map, Plus, Search, Eye, Trash2, Pencil } from 'lucide-react';

interface UserItem {
    id: string; email: string; name: string; department_id: string | null; department_name: string | null; roles: string[];
}

interface Department {
    id: string; name: string; parent_id: string | null; children: Department[];
}

interface RoleItem {
    id: string; name: string; description: string | null;
}

const ConfigPage: React.FC = () => {
    const [users, setUsers] = useState<UserItem[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [roles, setRoles] = useState<RoleItem[]>([]);
    const [loading, setLoading] = useState(true);

    // Role state
    const [roleCreateOpen, setRoleCreateOpen] = useState(false);
    const [roleEditItem, setRoleEditItem] = useState<RoleItem | null>(null);
    const [roleForm, setRoleForm] = useState({ id: '', name: '', description: '' });
    const [roleSubmitting, setRoleSubmitting] = useState(false);
    const [roleDetailOpen, setRoleDetailOpen] = useState<RoleItem | null>(null);

    // User state
    const [userCreateOpen, setUserCreateOpen] = useState(false);
    const [userEditItem, setUserEditItem] = useState<UserItem | null>(null);
    const [userForm, setUserForm] = useState({ id: '', email: '', name: '', department_id: '' });
    const [userSubmitting, setUserSubmitting] = useState(false);
    const [userDetailOpen, setUserDetailOpen] = useState<UserItem | null>(null);

    // Dept state
    const [deptCreateOpen, setDeptCreateOpen] = useState(false);
    const [deptEditItem, setDeptEditItem] = useState<{ id: string; name: string; parent_id: string | null } | null>(null);
    const [deptForm, setDeptForm] = useState({ id: '', name: '', parent_id: '' });
    const [deptSubmitting, setDeptSubmitting] = useState(false);

    // Search
    const [roleSearch, setRoleSearch] = useState('');
    const [userSearch, setUserSearch] = useState('');

    const fetchData = useCallback(() => {
        setLoading(true);
        Promise.all([
            fetch('/api/org/users').then(r => r.json()),
            fetch('/api/org/departments').then(r => r.json()),
            fetch('/api/org/roles').then(r => r.json()),
        ]).then(([u, d, r]) => {
            setUsers(u); setDepartments(d); setRoles(r); setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    // Flatten departments for selectors
    const flatDepts: { id: string; name: string }[] = [];
    const walkDepts = (deps: Department[]) => deps.forEach(d => { flatDepts.push({ id: d.id, name: d.name }); walkDepts(d.children || []); });
    walkDepts(departments);

    // ── Role Handlers ──
    const resetRoleForm = () => setRoleForm({ id: '', name: '', description: '' });
    const handleCreateRole = async () => {
        if (!roleForm.id || !roleForm.name) return;
        setRoleSubmitting(true);
        try {
            await fetch('/api/org/roles', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(roleForm) });
            setRoleCreateOpen(false); resetRoleForm(); fetchData();
        } finally { setRoleSubmitting(false); }
    };
    const handleEditRole = (r: RoleItem) => {
        setRoleEditItem(r);
        setRoleForm({ id: r.id, name: r.name, description: r.description || '' });
    };
    const handleUpdateRole = async () => {
        if (!roleEditItem || !roleForm.name) return;
        setRoleSubmitting(true);
        try {
            await fetch(`/api/org/roles/${roleEditItem.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(roleForm) });
            setRoleEditItem(null); resetRoleForm(); fetchData();
        } finally { setRoleSubmitting(false); }
    };
    const handleDeleteRole = async (id: string) => {
        if (!confirm(`确定要删除角色 "${id}" 吗？`)) return;
        await fetch(`/api/org/roles/${id}`, { method: 'DELETE' });
        fetchData();
    };

    // ── User Handlers ──
    const resetUserForm = () => setUserForm({ id: '', email: '', name: '', department_id: '' });
    const handleCreateUser = async () => {
        if (!userForm.id || !userForm.name || !userForm.email) return;
        setUserSubmitting(true);
        try {
            await fetch('/api/org/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...userForm, department_id: userForm.department_id || null }) });
            setUserCreateOpen(false); resetUserForm(); fetchData();
        } finally { setUserSubmitting(false); }
    };
    const handleEditUser = (u: UserItem) => {
        setUserEditItem(u);
        setUserForm({ id: u.id, email: u.email, name: u.name, department_id: u.department_id || '' });
    };
    const handleUpdateUser = async () => {
        if (!userEditItem || !userForm.name || !userForm.email) return;
        setUserSubmitting(true);
        try {
            await fetch(`/api/org/users/${userEditItem.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...userForm, department_id: userForm.department_id || null }) });
            setUserEditItem(null); resetUserForm(); fetchData();
        } finally { setUserSubmitting(false); }
    };
    const handleDeleteUser = async (id: string) => {
        if (!confirm(`确定要删除人员 "${id}" 吗？此操作不可恢复。`)) return;
        await fetch(`/api/org/users/${id}`, { method: 'DELETE' });
        fetchData();
    };

    // ── Dept Handlers ──
    const resetDeptForm = () => setDeptForm({ id: '', name: '', parent_id: '' });
    const handleCreateDept = async () => {
        if (!deptForm.id || !deptForm.name) return;
        setDeptSubmitting(true);
        try {
            await fetch('/api/org/departments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...deptForm, parent_id: deptForm.parent_id || null }) });
            setDeptCreateOpen(false); resetDeptForm(); fetchData();
        } finally { setDeptSubmitting(false); }
    };
    const handleEditDept = (d: { id: string; name: string; parent_id: string | null }) => {
        setDeptEditItem(d);
        setDeptForm({ id: d.id, name: d.name, parent_id: d.parent_id || '' });
    };
    const handleUpdateDept = async () => {
        if (!deptEditItem || !deptForm.name) return;
        setDeptSubmitting(true);
        try {
            await fetch(`/api/org/departments/${deptEditItem.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...deptForm, parent_id: deptForm.parent_id || null }) });
            setDeptEditItem(null); resetDeptForm(); fetchData();
        } finally { setDeptSubmitting(false); }
    };
    const handleDeleteDept = async (id: string) => {
        if (!confirm(`确定要删除部门 "${id}" 吗？`)) return;
        await fetch(`/api/org/departments/${id}`, { method: 'DELETE' });
        fetchData();
    };

    const renderDepartmentTree = (deps: Department[], depth = 0) => (
        <ul className={depth > 0 ? "ml-6 mt-2 border-l-2 border-slate-200 pl-4 space-y-2" : "space-y-4"}>
            {deps.map(dep => (
                <li key={dep.id}>
                    <div className="flex items-center gap-2 p-2.5 rounded-md hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100 group">
                        <Map className="h-4 w-4 text-indigo-500" />
                        <span className="font-medium">{dep.name}</span>
                        <Badge variant="outline" className="text-xs">{dep.id}</Badge>
                        <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs text-blue-600 hover:bg-blue-50" onClick={() => handleEditDept(dep)}>
                                <Pencil className="h-3 w-3" /> 修改
                            </Button>
                            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs text-destructive hover:bg-red-50" onClick={() => handleDeleteDept(dep.id)}>
                                <Trash2 className="h-3 w-3" /> 删除
                            </Button>
                        </div>
                    </div>
                    {dep.children && dep.children.length > 0 && renderDepartmentTree(dep.children, depth + 1)}
                </li>
            ))}
        </ul>
    );

    const filteredRoles = roles.filter(r => !roleSearch || r.name.includes(roleSearch) || r.id.includes(roleSearch));
    const filteredUsers = users.filter(u => !userSearch || u.name.includes(userSearch) || u.email.includes(userSearch));

    const renderRoleForm = () => (
        <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>角色编码 *</Label><Input value={roleForm.id} onChange={e => setRoleForm(f => ({ ...f, id: e.target.value }))} placeholder="如 auditor" disabled={!!roleEditItem} /></div>
                <div className="space-y-2"><Label>角色名称 *</Label><Input value={roleForm.name} onChange={e => setRoleForm(f => ({ ...f, name: e.target.value }))} placeholder="如 审计员" /></div>
            </div>
            <div className="space-y-2"><Label>描述</Label><textarea className="w-full min-h-[60px] rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none" value={roleForm.description} onChange={e => setRoleForm(f => ({ ...f, description: e.target.value }))} placeholder="角色职责..." /></div>
        </div>
    );

    const renderUserForm = () => (
        <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>工号 *</Label><Input value={userForm.id} onChange={e => setUserForm(f => ({ ...f, id: e.target.value }))} placeholder="如 U006" disabled={!!userEditItem} /></div>
                <div className="space-y-2"><Label>姓名 *</Label><Input value={userForm.name} onChange={e => setUserForm(f => ({ ...f, name: e.target.value }))} placeholder="员工姓名" /></div>
            </div>
            <div className="space-y-2"><Label>邮箱 *</Label><Input type="email" value={userForm.email} onChange={e => setUserForm(f => ({ ...f, email: e.target.value }))} placeholder="email@company.com" /></div>
            <div className="space-y-2">
                <Label>所属部门</Label>
                <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={userForm.department_id} onChange={e => setUserForm(f => ({ ...f, department_id: e.target.value }))}>
                    <option value="">未分配</option>
                    {flatDepts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
            </div>
        </div>
    );

    const renderDeptForm = () => (
        <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>部门编码 *</Label><Input value={deptForm.id} onChange={e => setDeptForm(f => ({ ...f, id: e.target.value }))} placeholder="如 D006" disabled={!!deptEditItem} /></div>
                <div className="space-y-2"><Label>部门名称 *</Label><Input value={deptForm.name} onChange={e => setDeptForm(f => ({ ...f, name: e.target.value }))} placeholder="部门名称" /></div>
            </div>
            <div className="space-y-2">
                <Label>上级部门</Label>
                <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={deptForm.parent_id} onChange={e => setDeptForm(f => ({ ...f, parent_id: e.target.value }))}>
                    <option value="">无（顶级部门）</option>
                    {flatDepts.filter(d => d.id !== deptForm.id).map(d => <option key={d.id} value={d.id}>{d.name} ({d.id})</option>)}
                </select>
            </div>
        </div>
    );

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">系统配置</h1>
                <p className="text-muted-foreground">管理组织架构、角色权限及系统参数。</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
                    <CardContent className="pt-4 pb-3">
                        <p className="text-xs text-blue-600 font-medium">角色数量</p>
                        <p className="text-2xl font-bold text-blue-700">{roles.length}</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-100">
                    <CardContent className="pt-4 pb-3">
                        <p className="text-xs text-emerald-600 font-medium">人员数量</p>
                        <p className="text-2xl font-bold text-emerald-700">{users.length}</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-purple-50 to-white border-purple-100">
                    <CardContent className="pt-4 pb-3">
                        <p className="text-xs text-purple-600 font-medium">部门数量</p>
                        <p className="text-2xl font-bold text-purple-700">{flatDepts.length}</p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="roles" className="w-full">
                <TabsList className="grid w-full max-w-sm grid-cols-3">
                    <TabsTrigger value="roles" className="flex items-center gap-2"><Shield className="h-4 w-4" /> 角色管理</TabsTrigger>
                    <TabsTrigger value="users" className="flex items-center gap-2"><Users className="h-4 w-4" /> 人员管理</TabsTrigger>
                    <TabsTrigger value="org" className="flex items-center gap-2"><Map className="h-4 w-4" /> 组织架构</TabsTrigger>
                </TabsList>

                {/* ── Roles Tab ── */}
                <TabsContent value="roles" className="mt-6 space-y-4">
                    <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="搜索角色..." className="pl-9 bg-white border-slate-200" value={roleSearch} onChange={e => setRoleSearch(e.target.value)} />
                        </div>
                        <Dialog open={roleCreateOpen} onOpenChange={o => { setRoleCreateOpen(o); if (!o) resetRoleForm(); }}>
                            <DialogTrigger asChild>
                                <Button size="sm" className="gap-1 ml-auto"><Plus className="h-4 w-4" /> 新建角色</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader><DialogTitle>新建角色</DialogTitle><DialogDescription>创建新的系统角色。</DialogDescription></DialogHeader>
                                {renderRoleForm()}
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setRoleCreateOpen(false)}>取消</Button>
                                    <Button onClick={handleCreateRole} disabled={roleSubmitting || !roleForm.id || !roleForm.name}>{roleSubmitting ? '创建中...' : '确认创建'}</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <div><CardTitle>角色管理</CardTitle><CardDescription>定义系统角色及其对应的功能权限。共 {roles.length} 个角色。</CardDescription></div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader><TableRow>
                                    <TableHead>角色名称</TableHead><TableHead>编码</TableHead><TableHead>描述</TableHead><TableHead className="text-right">操作</TableHead>
                                </TableRow></TableHeader>
                                <TableBody>
                                    {loading ? (
                                        <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground"><div className="flex items-center justify-center gap-2"><div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />加载中...</div></TableCell></TableRow>
                                    ) : filteredRoles.length === 0 ? (
                                        <TableRow><TableCell colSpan={4} className="h-24 text-center text-muted-foreground">{roleSearch ? '没有找到匹配的角色' : '暂无角色数据'}</TableCell></TableRow>
                                    ) : filteredRoles.map(role => (
                                        <TableRow key={role.id} className="hover:bg-slate-50/50">
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2 h-2 rounded-full ${role.id === 'admin' ? 'bg-red-500' : role.id === 'pm' ? 'bg-blue-500' : 'bg-green-500'}`} />
                                                    <span className="font-medium">{role.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell><Badge variant="outline" className="font-mono text-xs">{role.id}</Badge></TableCell>
                                            <TableCell className="text-sm text-muted-foreground">{role.description || '-'}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1">
                                                    <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => setRoleDetailOpen(role)}><Eye className="h-3.5 w-3.5" /> 详情</Button>
                                                    <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:bg-blue-50" onClick={() => handleEditRole(role)}><Pencil className="h-3.5 w-3.5" /> 修改</Button>
                                                    <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive hover:bg-red-50" onClick={() => handleDeleteRole(role.id)}><Trash2 className="h-3.5 w-3.5" /> 删除</Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ── Users Tab ── */}
                <TabsContent value="users" className="mt-6 space-y-4">
                    <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input placeholder="搜索姓名/邮箱..." className="pl-9 bg-white border-slate-200" value={userSearch} onChange={e => setUserSearch(e.target.value)} />
                        </div>
                        <Dialog open={userCreateOpen} onOpenChange={o => { setUserCreateOpen(o); if (!o) resetUserForm(); }}>
                            <DialogTrigger asChild>
                                <Button size="sm" className="gap-1 ml-auto"><Plus className="h-4 w-4" /> 新增人员</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader><DialogTitle>新增人员</DialogTitle><DialogDescription>创建企业员工账号。</DialogDescription></DialogHeader>
                                {renderUserForm()}
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setUserCreateOpen(false)}>取消</Button>
                                    <Button onClick={handleCreateUser} disabled={userSubmitting || !userForm.id || !userForm.name || !userForm.email}>{userSubmitting ? '创建中...' : '确认创建'}</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <div><CardTitle>人员管理</CardTitle><CardDescription>管理企业员工账号及权限分配。共 {users.length} 人。</CardDescription></div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader><TableRow>
                                    <TableHead>工号</TableHead><TableHead>姓名</TableHead><TableHead>账号/邮箱</TableHead><TableHead>所属部门</TableHead><TableHead>关联角色</TableHead><TableHead className="text-right">操作</TableHead>
                                </TableRow></TableHeader>
                                <TableBody>
                                    {filteredUsers.length === 0 ? (
                                        <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">{userSearch ? '没有找到匹配的记录' : '暂无人员数据'}</TableCell></TableRow>
                                    ) : filteredUsers.map(user => (
                                        <TableRow key={user.id} className="hover:bg-slate-50/50">
                                            <TableCell className="font-mono text-xs text-slate-500">{user.id}</TableCell>
                                            <TableCell className="font-medium">{user.name}</TableCell>
                                            <TableCell className="text-sm">{user.email}</TableCell>
                                            <TableCell>{user.department_name ? <Badge variant="outline" className="text-xs">{user.department_name}</Badge> : <span className="text-xs text-muted-foreground">-</span>}</TableCell>
                                            <TableCell>
                                                <div className="flex gap-1 flex-wrap">
                                                    {user.roles.length > 0 ? user.roles.map(r => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>) : <span className="text-xs text-muted-foreground">-</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-1">
                                                    <Button variant="ghost" size="sm" className="h-8 gap-1" onClick={() => setUserDetailOpen(user)}><Eye className="h-3.5 w-3.5" /> 详情</Button>
                                                    <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:bg-blue-50" onClick={() => handleEditUser(user)}><Pencil className="h-3.5 w-3.5" /> 修改</Button>
                                                    <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive hover:bg-red-50" onClick={() => handleDeleteUser(user.id)}><Trash2 className="h-3.5 w-3.5" /> 删除</Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ── Org Tab ── */}
                <TabsContent value="org" className="mt-6 space-y-4">
                    <div className="flex justify-end">
                        <Dialog open={deptCreateOpen} onOpenChange={o => { setDeptCreateOpen(o); if (!o) resetDeptForm(); }}>
                            <DialogTrigger asChild>
                                <Button size="sm" className="gap-1"><Plus className="h-4 w-4" /> 添加部门</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader><DialogTitle>添加部门</DialogTitle><DialogDescription>创建新的部门。</DialogDescription></DialogHeader>
                                {renderDeptForm()}
                                <DialogFooter>
                                    <Button variant="outline" onClick={() => setDeptCreateOpen(false)}>取消</Button>
                                    <Button onClick={handleCreateDept} disabled={deptSubmitting || !deptForm.id || !deptForm.name}>{deptSubmitting ? '创建中...' : '确认创建'}</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <div><CardTitle>组织架构</CardTitle><CardDescription>维护公司部门层级结构。共 {flatDepts.length} 个部门。hover 显示操作按钮。</CardDescription></div>
                        </CardHeader>
                        <CardContent>
                            <div className="bg-slate-50/50 p-4 rounded-lg border">
                                {departments.length > 0 ? renderDepartmentTree(departments) : (
                                    <p className="text-center text-muted-foreground py-8">暂无组织架构数据</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Role Detail Dialog */}
            <Dialog open={!!roleDetailOpen} onOpenChange={open => !open && setRoleDetailOpen(null)}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader><DialogTitle>角色详情</DialogTitle></DialogHeader>
                    {roleDetailOpen && (
                        <div className="space-y-4 py-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div><p className="text-xs text-muted-foreground mb-1">角色编码</p><p className="font-mono text-sm">{roleDetailOpen.id}</p></div>
                                <div><p className="text-xs text-muted-foreground mb-1">角色名称</p><p className="font-medium">{roleDetailOpen.name}</p></div>
                            </div>
                            <div><p className="text-xs text-muted-foreground mb-1">角色描述</p><p className="text-sm">{roleDetailOpen.description || '暂无描述'}</p></div>
                        </div>
                    )}
                    <DialogFooter><Button variant="outline" onClick={() => setRoleDetailOpen(null)}>关闭</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Role Edit Dialog */}
            <Dialog open={!!roleEditItem} onOpenChange={o => { if (!o) { setRoleEditItem(null); resetRoleForm(); } }}>
                <DialogContent>
                    <DialogHeader><DialogTitle>修改角色</DialogTitle><DialogDescription>修改角色 {roleEditItem?.id} 的信息。</DialogDescription></DialogHeader>
                    {renderRoleForm()}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setRoleEditItem(null); resetRoleForm(); }}>取消</Button>
                        <Button onClick={handleUpdateRole} disabled={roleSubmitting || !roleForm.name}>{roleSubmitting ? '保存中...' : '保存修改'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* User Detail Dialog */}
            <Dialog open={!!userDetailOpen} onOpenChange={open => !open && setUserDetailOpen(null)}>
                <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader><DialogTitle>人员详情</DialogTitle></DialogHeader>
                    {userDetailOpen && (
                        <div className="space-y-4 py-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div><p className="text-xs text-muted-foreground mb-1">工号</p><p className="font-mono text-sm">{userDetailOpen.id}</p></div>
                                <div><p className="text-xs text-muted-foreground mb-1">姓名</p><p className="font-medium">{userDetailOpen.name}</p></div>
                            </div>
                            <div><p className="text-xs text-muted-foreground mb-1">邮箱</p><p className="text-sm">{userDetailOpen.email}</p></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><p className="text-xs text-muted-foreground mb-1">所属部门</p><p className="text-sm">{userDetailOpen.department_name || '未分配'}</p></div>
                                <div>
                                    <p className="text-xs text-muted-foreground mb-1">关联角色</p>
                                    <div className="flex gap-1 flex-wrap">{userDetailOpen.roles.length > 0 ? userDetailOpen.roles.map(r => <Badge key={r} variant="secondary" className="text-xs">{r}</Badge>) : <span className="text-xs text-muted-foreground">无</span>}</div>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter><Button variant="outline" onClick={() => setUserDetailOpen(null)}>关闭</Button></DialogFooter>
                </DialogContent>
            </Dialog>

            {/* User Edit Dialog */}
            <Dialog open={!!userEditItem} onOpenChange={o => { if (!o) { setUserEditItem(null); resetUserForm(); } }}>
                <DialogContent>
                    <DialogHeader><DialogTitle>修改人员</DialogTitle><DialogDescription>修改人员 {userEditItem?.id} 的信息。</DialogDescription></DialogHeader>
                    {renderUserForm()}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setUserEditItem(null); resetUserForm(); }}>取消</Button>
                        <Button onClick={handleUpdateUser} disabled={userSubmitting || !userForm.name || !userForm.email}>{userSubmitting ? '保存中...' : '保存修改'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dept Edit Dialog */}
            <Dialog open={!!deptEditItem} onOpenChange={o => { if (!o) { setDeptEditItem(null); resetDeptForm(); } }}>
                <DialogContent>
                    <DialogHeader><DialogTitle>修改部门</DialogTitle><DialogDescription>修改部门 {deptEditItem?.id} 的信息。</DialogDescription></DialogHeader>
                    {renderDeptForm()}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setDeptEditItem(null); resetDeptForm(); }}>取消</Button>
                        <Button onClick={handleUpdateDept} disabled={deptSubmitting || !deptForm.name}>{deptSubmitting ? '保存中...' : '保存修改'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ConfigPage;
