import React, { useEffect, useState, useCallback } from 'react';
import { Receipt, Check, X, Search, Pencil } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Reimbursement {
    id: number;
    title: string;
    amount: number;
    applicant_id: string;
    status: string;
    remark: string | null;
    created_at: string;
}

const ReimbursementPage: React.FC = () => {
    const [items, setItems] = useState<Reimbursement[]>([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [editItem, setEditItem] = useState<Reimbursement | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({ title: '', amount: '', applicant_id: 'U001', remark: '' });

    const fetchData = useCallback(() => {
        setLoading(true);
        fetch('/api/affairs/reimbursements')
            .then(res => res.json())
            .then(data => { setItems(data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const resetForm = () => setFormData({ title: '', amount: '', applicant_id: 'U001', remark: '' });

    const handleAction = async (id: number, action: string) => {
        const label = action === 'APPROVED' ? '通过' : '驳回';
        if (!confirm(`确定要${label}此报销申请吗？`)) return;
        await fetch(`/api/affairs/reimbursements/${id}/action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: 'U001', action, remark: '' })
        });
        fetchData();
    };

    const handleCreate = async () => {
        if (!formData.title || !formData.amount) return;
        setSubmitting(true);
        try {
            await fetch('/api/affairs/reimbursements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, amount: parseFloat(formData.amount) }),
            });
            setCreateOpen(false);
            resetForm();
            fetchData();
        } finally { setSubmitting(false); }
    };

    const handleEdit = (item: Reimbursement) => {
        if (item.status !== 'PENDING') return;
        setEditItem(item);
        setFormData({ title: item.title, amount: String(item.amount), applicant_id: item.applicant_id, remark: item.remark || '' });
    };

    const handleUpdate = async () => {
        if (!editItem || !formData.title || !formData.amount) return;
        setSubmitting(true);
        try {
            await fetch(`/api/affairs/reimbursements/${editItem.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, amount: parseFloat(formData.amount) }),
            });
            setEditItem(null);
            resetForm();
            fetchData();
        } finally { setSubmitting(false); }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'APPROVED': return <Badge className="bg-emerald-100 text-emerald-700 border-none"><Check className="h-3 w-3 mr-1" />已通过</Badge>;
            case 'REJECTED': return <Badge className="bg-red-100 text-red-700 border-none"><X className="h-3 w-3 mr-1" />已驳回</Badge>;
            default: return <Badge className="bg-amber-100 text-amber-700 border-none"><div className="h-1.5 w-1.5 rounded-full bg-amber-500 mr-1.5" />审批中</Badge>;
        }
    };

    const filtered = items.filter(item =>
        !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const pendingCount = items.filter(i => i.status === 'PENDING').length;
    const totalAmount = items.reduce((sum, i) => sum + i.amount, 0);

    const renderForm = () => (
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label>报销标题 *</Label>
                <Input value={formData.title} onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} placeholder="如：出差差旅费" />
            </div>
            <div className="space-y-2">
                <Label>金额 *</Label>
                <Input type="number" step="0.01" min="0" value={formData.amount} onChange={e => setFormData(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" />
            </div>
            <div className="space-y-2">
                <Label>备注</Label>
                <textarea className="w-full min-h-[80px] rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none" value={formData.remark} onChange={e => setFormData(f => ({ ...f, remark: e.target.value }))} placeholder="报销说明..." />
            </div>
        </div>
    );

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">报销管理</h1>
                    <p className="text-sm text-muted-foreground">管理所有报销申请及审批流程。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={o => { setCreateOpen(o); if (!o) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Receipt className="h-4 w-4" /> 发起报销</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[420px]">
                        <DialogHeader>
                            <DialogTitle>发起报销</DialogTitle>
                            <DialogDescription>填写报销信息后提交审批。</DialogDescription>
                        </DialogHeader>
                        {renderForm()}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting || !formData.title || !formData.amount}>{submitting ? '提交中...' : '提交报销'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-lg border border-slate-200 p-4">
                    <p className="text-xs text-muted-foreground">总报销数</p>
                    <p className="text-2xl font-semibold mt-1">{items.length}</p>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-4">
                    <p className="text-xs text-muted-foreground">待审批</p>
                    <p className="text-2xl font-semibold mt-1 text-amber-600">{pendingCount}</p>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 p-4">
                    <p className="text-xs text-muted-foreground">总金额</p>
                    <p className="text-2xl font-semibold mt-1">¥{totalAmount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</p>
                </div>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="搜索报销标题..." className="pl-9 bg-white border-slate-200" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>报销列表</CardTitle>
                    <CardDescription>查看和审批报销申请。</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>标题</TableHead>
                                <TableHead>金额</TableHead>
                                <TableHead>申请人</TableHead>
                                <TableHead>状态</TableHead>
                                <TableHead className="text-right">操作</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />加载中...
                                    </div>
                                </TableCell></TableRow>
                            ) : filtered.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    {searchQuery ? `没有找到匹配 "${searchQuery}" 的记录` : '暂无报销记录'}
                                </TableCell></TableRow>
                            ) : filtered.map(item => (
                                <TableRow key={item.id} className="hover:bg-slate-50/50">
                                    <TableCell className="font-medium">{item.title}</TableCell>
                                    <TableCell className="font-mono text-sm">¥{item.amount.toFixed(2)}</TableCell>
                                    <TableCell>{item.applicant_id}</TableCell>
                                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-1">
                                            {item.status === 'PENDING' && (
                                                <>
                                                    <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:bg-blue-50" onClick={() => handleEdit(item)}>
                                                        <Pencil className="h-3.5 w-3.5" /> 修改
                                                    </Button>
                                                    <Button variant="outline" size="sm" className="h-8 text-green-600 hover:bg-green-50 hover:text-green-700 gap-1" onClick={() => handleAction(item.id, 'APPROVED')}>
                                                        <Check className="h-3.5 w-3.5" /> 通过
                                                    </Button>
                                                    <Button variant="outline" size="sm" className="h-8 text-red-600 hover:bg-red-50 hover:text-red-700 gap-1" onClick={() => handleAction(item.id, 'REJECTED')}>
                                                        <X className="h-3.5 w-3.5" /> 驳回
                                                    </Button>
                                                </>
                                            )}
                                            {item.status !== 'PENDING' && <span className="text-xs text-muted-foreground">已处理</span>}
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
                        <DialogTitle>修改报销</DialogTitle>
                        <DialogDescription>修改报销申请 #{editItem?.id} 的信息（仅在审批前可修改）。</DialogDescription>
                    </DialogHeader>
                    {renderForm()}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setEditItem(null); resetForm(); }}>取消</Button>
                        <Button onClick={handleUpdate} disabled={submitting || !formData.title || !formData.amount}>{submitting ? '保存中...' : '保存修改'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ReimbursementPage;
