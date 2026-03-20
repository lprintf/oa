import React, { useEffect, useState, useCallback } from 'react';
import { FileText, Search, Trash2, Pencil } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Contract {
    id: number; code: string; name: string; contract_type: string;
    customer_name: string | null; amount: number; sign_date: string | null; status: string;
}

const ContractsInPage: React.FC = () => {
    const [items, setItems] = useState<Contract[]>([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [editItem, setEditItem] = useState<Contract | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({ code: '', name: '', customer_name: '', amount: '', sign_date: '', remark: '', status: 'draft' });

    const fetchData = useCallback(() => {
        setLoading(true);
        fetch('/api/business/contracts?contract_type=income')
            .then(r => r.json()).then(d => { setItems(d); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const resetForm = () => setFormData({ code: '', name: '', customer_name: '', amount: '', sign_date: '', remark: '', status: 'draft' });

    const handleCreate = async () => {
        if (!formData.code || !formData.name) return;
        setSubmitting(true);
        try {
            await fetch('/api/business/contracts', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, contract_type: 'income', amount: parseFloat(formData.amount) || 0, sign_date: formData.sign_date || null }),
            });
            setCreateOpen(false); resetForm(); fetchData();
        } finally { setSubmitting(false); }
    };

    const handleEdit = (c: Contract) => {
        setEditItem(c);
        setFormData({ code: c.code, name: c.name, customer_name: c.customer_name || '', amount: String(c.amount), sign_date: c.sign_date ? c.sign_date.slice(0, 10) : '', remark: '', status: c.status });
    };

    const handleUpdate = async () => {
        if (!editItem || !formData.code || !formData.name) return;
        setSubmitting(true);
        try {
            await fetch(`/api/business/contracts/${editItem.id}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, contract_type: 'income', amount: parseFloat(formData.amount) || 0, sign_date: formData.sign_date || null }),
            });
            setEditItem(null); resetForm(); fetchData();
        } finally { setSubmitting(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('确定要删除该合同吗？')) return;
        await fetch(`/api/business/contracts/${id}`, { method: 'DELETE' });
        fetchData();
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active': return <Badge className="bg-emerald-100 text-emerald-700 border-none">生效中</Badge>;
            case 'completed': return <Badge className="bg-blue-100 text-blue-700 border-none">已完成</Badge>;
            default: return <Badge className="bg-slate-100 text-slate-700 border-none">草稿</Badge>;
        }
    };

    const filtered = items.filter(c => !searchQuery || c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.code.toLowerCase().includes(searchQuery.toLowerCase()));

    const renderForm = () => (
        <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>合同编号 *</Label><Input value={formData.code} onChange={e => setFormData(f => ({ ...f, code: e.target.value }))} placeholder="如 HT-2024-001" /></div>
                <div className="space-y-2"><Label>合同名称 *</Label><Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="合同名称" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>客户名称</Label><Input value={formData.customer_name} onChange={e => setFormData(f => ({ ...f, customer_name: e.target.value }))} placeholder="客户名称" /></div>
                <div className="space-y-2"><Label>合同金额</Label><Input type="number" step="0.01" value={formData.amount} onChange={e => setFormData(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>签约日期</Label><Input type="date" value={formData.sign_date} onChange={e => setFormData(f => ({ ...f, sign_date: e.target.value }))} /></div>
                <div className="space-y-2">
                    <Label>状态</Label>
                    <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.status} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}>
                        <option value="draft">草稿</option><option value="active">生效中</option><option value="completed">已完成</option>
                    </select>
                </div>
            </div>
        </div>
    );

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">收款合同管理</h1>
                    <p className="text-sm text-muted-foreground">管理项目收款合同及回款记录。共 {items.length} 份合同。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={o => { setCreateOpen(o); if (!o) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><FileText className="h-4 w-4" /> 新建合同</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader><DialogTitle>新建收款合同</DialogTitle><DialogDescription>录入合同信息。</DialogDescription></DialogHeader>
                        {renderForm()}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting || !formData.code || !formData.name}>{submitting ? '提交中...' : '确认创建'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="搜索合同编号/名称..." className="pl-9 bg-white border-slate-200" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
            </div>

            <Card>
                <CardHeader><CardTitle>收款合同列表</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader><TableRow>
                            <TableHead>合同编号</TableHead><TableHead>合同名称</TableHead><TableHead>客户</TableHead><TableHead>金额</TableHead><TableHead>状态</TableHead><TableHead className="text-right">操作</TableHead>
                        </TableRow></TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground"><div className="flex items-center justify-center gap-2"><div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />加载中...</div></TableCell></TableRow>
                            ) : filtered.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">{searchQuery ? '没有找到匹配的合同' : '暂无收款合同'}</TableCell></TableRow>
                            ) : filtered.map(c => (
                                <TableRow key={c.id} className="hover:bg-slate-50/50">
                                    <TableCell className="font-mono text-xs text-slate-500">{c.code}</TableCell>
                                    <TableCell className="font-medium">{c.name}</TableCell>
                                    <TableCell>{c.customer_name || '-'}</TableCell>
                                    <TableCell className="font-mono text-sm">¥{c.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</TableCell>
                                    <TableCell>{getStatusBadge(c.status)}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1">
                                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:bg-blue-50" onClick={() => handleEdit(c)}><Pencil className="h-3.5 w-3.5" /> 修改</Button>
                                            <Button variant="ghost" size="sm" className="h-8 gap-1 text-destructive hover:bg-red-50" onClick={() => handleDelete(c.id)}><Trash2 className="h-3.5 w-3.5" /> 删除</Button>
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
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader><DialogTitle>修改合同</DialogTitle><DialogDescription>修改合同 {editItem?.code} 的信息。</DialogDescription></DialogHeader>
                    {renderForm()}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setEditItem(null); resetForm(); }}>取消</Button>
                        <Button onClick={handleUpdate} disabled={submitting || !formData.code || !formData.name}>{submitting ? '保存中...' : '保存修改'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ContractsInPage;
