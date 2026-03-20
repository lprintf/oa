import React, { useEffect, useState, useCallback } from 'react';
import { Building, Plus, Pencil, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Department {
    id: string;
    name: string;
    parent_id: string | null;
    children: Department[];
}

const DepartmentsPage: React.FC = () => {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [flatDepts, setFlatDepts] = useState<{ id: string; name: string }[]>([]);
    const [createOpen, setCreateOpen] = useState(false);
    const [editItem, setEditItem] = useState<{ id: string; name: string; parent_id: string | null } | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({ id: '', name: '', parent_id: '' });

    const fetchData = useCallback(() => {
        fetch('/api/org/departments').then(r => r.json()).then(data => {
            setDepartments(data);
            const flat: { id: string; name: string }[] = [];
            const walk = (deps: Department[]) => deps.forEach(d => { flat.push({ id: d.id, name: d.name }); walk(d.children || []); });
            walk(data);
            setFlatDepts(flat);
        }).catch(() => { });
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const resetForm = () => setFormData({ id: '', name: '', parent_id: '' });

    const handleCreate = async () => {
        if (!formData.id || !formData.name) return;
        setSubmitting(true);
        try {
            await fetch('/api/org/departments', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, parent_id: formData.parent_id || null }),
            });
            setCreateOpen(false); resetForm(); fetchData();
        } finally { setSubmitting(false); }
    };

    const handleEdit = (dep: Department) => {
        setEditItem({ id: dep.id, name: dep.name, parent_id: dep.parent_id });
        setFormData({ id: dep.id, name: dep.name, parent_id: dep.parent_id || '' });
    };

    const handleUpdate = async () => {
        if (!editItem || !formData.name) return;
        setSubmitting(true);
        try {
            await fetch(`/api/org/departments/${editItem.id}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, parent_id: formData.parent_id || null }),
            });
            setEditItem(null); resetForm(); fetchData();
        } finally { setSubmitting(false); }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`确定要删除部门 "${name}" (${id}) 吗？`)) return;
        await fetch(`/api/org/departments/${id}`, { method: 'DELETE' });
        fetchData();
    };

    const countChildren = (dep: Department): number => {
        let count = dep.children?.length || 0;
        dep.children?.forEach(c => { count += countChildren(c); });
        return count;
    };

    const renderForm = () => (
        <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>部门编码 *</Label><Input value={formData.id} onChange={e => setFormData(f => ({ ...f, id: e.target.value }))} placeholder="如 D006" disabled={!!editItem} /></div>
                <div className="space-y-2"><Label>部门名称 *</Label><Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="部门名称" /></div>
            </div>
            <div className="space-y-2">
                <Label>上级部门</Label>
                <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.parent_id} onChange={e => setFormData(f => ({ ...f, parent_id: e.target.value }))}>
                    <option value="">无（顶级部门）</option>
                    {flatDepts.filter(d => d.id !== formData.id).map(d => <option key={d.id} value={d.id}>{d.name} ({d.id})</option>)}
                </select>
            </div>
        </div>
    );

    const renderTree = (deps: Department[], depth = 0) => (
        <ul className={depth > 0 ? "ml-6 mt-2 border-l-2 border-slate-200 pl-4 space-y-2" : "space-y-3"}>
            {deps.map(dep => (
                <li key={dep.id}>
                    <div className="flex items-center gap-2 p-2.5 rounded-md hover:bg-slate-50 transition-colors group">
                        <Building className="h-4 w-4 text-primary" />
                        <span className="font-medium">{dep.name}</span>
                        <Badge variant="outline" className="text-xs">{dep.id}</Badge>
                        {dep.children?.length > 0 && (
                            <span className="text-xs text-muted-foreground">{countChildren(dep)} 子部门</span>
                        )}
                        <div className="ml-auto flex gap-1">
                            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs text-blue-600 hover:bg-blue-50" onClick={() => handleEdit(dep)}>
                                <Pencil className="h-3 w-3" /> 修改
                            </Button>
                            <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs text-destructive hover:bg-red-50" onClick={() => handleDelete(dep.id, dep.name)}>
                                <Trash2 className="h-3 w-3" /> 删除
                            </Button>
                        </div>
                    </div>
                    {dep.children?.length > 0 && renderTree(dep.children, depth + 1)}
                </li>
            ))}
        </ul>
    );

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">部门管理</h1>
                    <p className="text-sm text-muted-foreground">维护公司组织架构和部门层级。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={o => { setCreateOpen(o); if (!o) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Plus className="h-4 w-4" /> 添加部门</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[420px]">
                        <DialogHeader><DialogTitle>添加部门</DialogTitle><DialogDescription>创建新的部门并指定上级归属。</DialogDescription></DialogHeader>
                        {renderForm()}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting || !formData.id || !formData.name}>{submitting ? '创建中...' : '确认创建'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>组织架构</CardTitle>
                    <CardDescription>公司部门层级结构。共 {flatDepts.length} 个部门。</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="bg-slate-50/50 p-4 rounded-lg border">
                        {departments.length > 0 ? renderTree(departments) : (
                            <p className="text-center text-muted-foreground py-8">暂无部门数据</p>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Edit Dialog */}
            <Dialog open={!!editItem} onOpenChange={o => { if (!o) { setEditItem(null); resetForm(); } }}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader><DialogTitle>修改部门</DialogTitle><DialogDescription>修改部门 {editItem?.name} ({editItem?.id}) 的信息。</DialogDescription></DialogHeader>
                    {renderForm()}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setEditItem(null); resetForm(); }}>取消</Button>
                        <Button onClick={handleUpdate} disabled={submitting || !formData.name}>{submitting ? '保存中...' : '保存修改'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default DepartmentsPage;
