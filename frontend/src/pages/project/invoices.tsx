import React, { useEffect, useState, useCallback } from 'react';
import { FileArchive, Search, Pencil } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Invoice {
    id: number; invoice_no: string; project_name: string | null; amount: number;
    invoice_date: string | null; status: string; remark: string | null;
}

const InvoicesPage: React.FC = () => {
    const [items, setItems] = useState<Invoice[]>([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [editItem, setEditItem] = useState<Invoice | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({ invoice_no: '', project_name: '', amount: '', invoice_date: '', remark: '', status: 'pending' });

    const fetchData = useCallback(() => {
        setLoading(true);
        fetch('/api/business/invoices')
            .then(r => r.json()).then(d => { setItems(d); setLoading(false); }).catch(() => setLoading(false));
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const resetForm = () => setFormData({ invoice_no: '', project_name: '', amount: '', invoice_date: '', remark: '', status: 'pending' });

    const handleCreate = async () => {
        if (!formData.invoice_no || !formData.amount) return;
        setSubmitting(true);
        try {
            await fetch('/api/business/invoices', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, amount: parseFloat(formData.amount) || 0, invoice_date: formData.invoice_date || null }),
            });
            setCreateOpen(false); resetForm(); fetchData();
        } finally { setSubmitting(false); }
    };

    const handleEdit = (inv: Invoice) => {
        setEditItem(inv);
        setFormData({
            invoice_no: inv.invoice_no, project_name: inv.project_name || '',
            amount: String(inv.amount), invoice_date: inv.invoice_date ? inv.invoice_date.slice(0, 10) : '',
            remark: inv.remark || '', status: inv.status,
        });
    };

    const handleUpdate = async () => {
        if (!editItem || !formData.invoice_no) return;
        setSubmitting(true);
        try {
            await fetch(`/api/business/invoices/${editItem.id}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, amount: parseFloat(formData.amount) || 0, invoice_date: formData.invoice_date || null }),
            });
            setEditItem(null); resetForm(); fetchData();
        } finally { setSubmitting(false); }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'issued': return <Badge className="bg-emerald-100 text-emerald-700 border-none">已开票</Badge>;
            case 'cancelled': return <Badge className="bg-red-100 text-red-700 border-none">已作废</Badge>;
            default: return <Badge className="bg-amber-100 text-amber-700 border-none">待开票</Badge>;
        }
    };

    const filtered = items.filter(c => !searchQuery || c.invoice_no.includes(searchQuery) || (c.project_name || '').includes(searchQuery));

    const renderForm = () => (
        <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>发票编号 *</Label><Input value={formData.invoice_no} onChange={e => setFormData(f => ({ ...f, invoice_no: e.target.value }))} placeholder="如 FP-2024-001" /></div>
                <div className="space-y-2"><Label>金额 *</Label><Input type="number" step="0.01" value={formData.amount} onChange={e => setFormData(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" /></div>
            </div>
            <div className="space-y-2"><Label>关联项目</Label><Input value={formData.project_name} onChange={e => setFormData(f => ({ ...f, project_name: e.target.value }))} placeholder="项目名称" /></div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>开票日期</Label><Input type="date" value={formData.invoice_date} onChange={e => setFormData(f => ({ ...f, invoice_date: e.target.value }))} /></div>
                <div className="space-y-2">
                    <Label>状态</Label>
                    <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.status} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}>
                        <option value="pending">待开票</option><option value="issued">已开票</option><option value="cancelled">已作废</option>
                    </select>
                </div>
            </div>
            <div className="space-y-2"><Label>备注</Label><textarea className="w-full min-h-[60px] rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none" value={formData.remark} onChange={e => setFormData(f => ({ ...f, remark: e.target.value }))} placeholder="备注信息..." /></div>
        </div>
    );

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">开票管理</h1>
                    <p className="text-sm text-muted-foreground">管理项目开票申请及发票记录。共 {items.length} 条记录。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={o => { setCreateOpen(o); if (!o) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><FileArchive className="h-4 w-4" /> 申请开票</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[450px]">
                        <DialogHeader><DialogTitle>申请开票</DialogTitle><DialogDescription>填写发票信息并提交开票申请。</DialogDescription></DialogHeader>
                        {renderForm()}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting || !formData.invoice_no || !formData.amount}>{submitting ? '提交中...' : '提交申请'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="搜索发票编号/项目名..." className="pl-9 bg-white border-slate-200" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
            </div>

            <Card>
                <CardHeader><CardTitle>开票记录</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader><TableRow>
                            <TableHead>发票编号</TableHead><TableHead>项目</TableHead><TableHead>金额</TableHead><TableHead>开票日期</TableHead><TableHead>状态</TableHead><TableHead className="text-right">操作</TableHead>
                        </TableRow></TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground"><div className="flex items-center justify-center gap-2"><div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />加载中...</div></TableCell></TableRow>
                            ) : filtered.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">{searchQuery ? '没有找到匹配的记录' : '暂无开票记录'}</TableCell></TableRow>
                            ) : filtered.map(inv => (
                                <TableRow key={inv.id} className="hover:bg-slate-50/50">
                                    <TableCell className="font-mono text-xs text-slate-500">{inv.invoice_no}</TableCell>
                                    <TableCell className="font-medium">{inv.project_name || '-'}</TableCell>
                                    <TableCell className="font-mono text-sm">¥{inv.amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</TableCell>
                                    <TableCell className="text-sm">{inv.invoice_date ? new Date(inv.invoice_date).toLocaleDateString('zh-CN') : '-'}</TableCell>
                                    <TableCell>{getStatusBadge(inv.status)}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:bg-blue-50" onClick={() => handleEdit(inv)}><Pencil className="h-3.5 w-3.5" /> 修改</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={!!editItem} onOpenChange={o => { if (!o) { setEditItem(null); resetForm(); } }}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader><DialogTitle>修改发票</DialogTitle><DialogDescription>修改发票 {editItem?.invoice_no} 的信息。</DialogDescription></DialogHeader>
                    {renderForm()}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setEditItem(null); resetForm(); }}>取消</Button>
                        <Button onClick={handleUpdate} disabled={submitting || !formData.invoice_no}>{submitting ? '保存中...' : '保存修改'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default InvoicesPage;
