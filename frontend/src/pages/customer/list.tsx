import React, { useEffect, useState, useCallback } from 'react';
import { UserSquare, Trash2, Search, Pencil } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Customer {
    id: number;
    name: string;
    contact_person: string | null;
    phone: string | null;
}

const CustomerListPage: React.FC = () => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [editItem, setEditItem] = useState<Customer | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({ name: '', contact_person: '', phone: '' });

    const fetchCustomers = useCallback(() => {
        setLoading(true);
        fetch('/api/customers/')
            .then(res => res.json())
            .then(data => { setCustomers(data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

    const resetForm = () => setFormData({ name: '', contact_person: '', phone: '' });

    const handleCreate = async () => {
        if (!formData.name) return;
        setSubmitting(true);
        try {
            await fetch('/api/customers/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            setCreateOpen(false);
            resetForm();
            fetchCustomers();
        } finally { setSubmitting(false); }
    };

    const handleEdit = (c: Customer) => {
        setEditItem(c);
        setFormData({ name: c.name, contact_person: c.contact_person || '', phone: c.phone || '' });
    };

    const handleUpdate = async () => {
        if (!editItem || !formData.name) return;
        setSubmitting(true);
        try {
            await fetch(`/api/customers/${editItem.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            setEditItem(null);
            resetForm();
            fetchCustomers();
        } finally { setSubmitting(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('确定要删除该客户吗？')) return;
        await fetch(`/api/customers/${id}`, { method: 'DELETE' });
        fetchCustomers();
    };

    const filtered = customers.filter(c =>
        !searchQuery || c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.contact_person?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderForm = () => (
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label>客户名称 *</Label>
                <Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="如：深圳腾讯科技有限公司" />
            </div>
            <div className="space-y-2">
                <Label>联系人</Label>
                <Input value={formData.contact_person} onChange={e => setFormData(f => ({ ...f, contact_person: e.target.value }))} placeholder="联系人姓名" />
            </div>
            <div className="space-y-2">
                <Label>联系方式</Label>
                <Input value={formData.phone} onChange={e => setFormData(f => ({ ...f, phone: e.target.value }))} placeholder="电话号码" />
            </div>
        </div>
    );

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">客户列表</h1>
                    <p className="text-sm text-muted-foreground">管理公司客户信息。共 {customers.length} 位客户。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={o => { setCreateOpen(o); if (!o) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><UserSquare className="h-4 w-4" /> 新增客户</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[420px]">
                        <DialogHeader>
                            <DialogTitle>新增客户</DialogTitle>
                            <DialogDescription>添加新的客户信息到系统。</DialogDescription>
                        </DialogHeader>
                        {renderForm()}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting || !formData.name}>{submitting ? '提交中...' : '确认创建'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="搜索客户名称/联系人..." className="pl-9 bg-white border-slate-200" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
            </div>

            <Card>
                <CardHeader><CardTitle>客户列表</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>客户名称</TableHead>
                                <TableHead>联系人</TableHead>
                                <TableHead>联系方式</TableHead>
                                <TableHead className="text-right">操作</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />
                                        <span>加载中...</span>
                                    </div>
                                </TableCell></TableRow>
                            ) : filtered.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    {searchQuery ? `没有找到匹配 "${searchQuery}" 的客户` : '暂无客户数据，点击"新增客户"开始添加'}
                                </TableCell></TableRow>
                            ) : filtered.map(c => (
                                <TableRow key={c.id} className="hover:bg-slate-50/50">
                                    <TableCell className="font-mono text-xs text-slate-400">{c.id}</TableCell>
                                    <TableCell className="font-medium">{c.name}</TableCell>
                                    <TableCell>{c.contact_person || '-'}</TableCell>
                                    <TableCell>{c.phone || '-'}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1">
                                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:bg-blue-50" onClick={() => handleEdit(c)}>
                                                <Pencil className="h-3.5 w-3.5" /> 修改
                                            </Button>
                                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive hover:bg-red-50" onClick={() => handleDelete(c.id)}>
                                                <Trash2 className="h-3.5 w-3.5" /> 删除
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Edit Dialog */}
            <Dialog open={!!editItem} onOpenChange={o => { if (!o) { setEditItem(null); resetForm(); } }}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                        <DialogTitle>修改客户</DialogTitle>
                        <DialogDescription>修改客户 #{editItem?.id} 的信息。</DialogDescription>
                    </DialogHeader>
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

export default CustomerListPage;
