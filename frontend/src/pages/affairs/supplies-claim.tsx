import React, { useEffect, useState, useCallback } from 'react';
import { CheckSquare, Search, Check, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface SupplyClaim {
    id: number;
    applicant_id: string;
    supply_name: string;
    quantity: number;
    status: string;
    remark: string | null;
}

interface Supply { id: number; name: string; stock: number; }

const SuppliesClaimPage: React.FC = () => {
    const [claims, setClaims] = useState<SupplyClaim[]>([]);
    const [supplies, setSupplies] = useState<Supply[]>([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({ supply_name: '', quantity: '1', remark: '' });

    const fetchData = useCallback(() => {
        setLoading(true);
        Promise.all([
            fetch('/api/business/supply-claims').then(r => r.json()),
            fetch('/api/affairs/supplies').then(r => r.json()),
        ]).then(([c, s]) => { setClaims(c); setSupplies(s); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleCreate = async () => {
        if (!formData.supply_name) return;
        setSubmitting(true);
        try {
            await fetch('/api/business/supply-claims', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, quantity: parseInt(formData.quantity) || 1 }),
            });
            setCreateOpen(false);
            setFormData({ supply_name: '', quantity: '1', remark: '' });
            fetchData();
        } finally { setSubmitting(false); }
    };

    const handleAction = async (id: number, action: string) => {
        const label = action === 'APPROVED' ? '通过' : '驳回';
        if (!confirm(`确定要${label}此申领请求吗？`)) return;
        await fetch(`/api/business/supply-claims/${id}/action`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action }),
        });
        fetchData();
    };

    const filtered = claims.filter(c => !searchQuery || c.supply_name.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">用品申领</h1>
                    <p className="text-sm text-muted-foreground">查看和管理用品申领记录。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><CheckSquare className="h-4 w-4" /> 发起申领</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[420px]">
                        <DialogHeader>
                            <DialogTitle>发起用品申领</DialogTitle>
                            <DialogDescription>选择需要申领的用品及数量。</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                                <Label>用品名称 *</Label>
                                <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.supply_name} onChange={e => setFormData(f => ({ ...f, supply_name: e.target.value }))}>
                                    <option value="">选择用品</option>
                                    {supplies.map(s => <option key={s.id} value={s.name}>{s.name} (库存: {s.stock})</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>数量</Label>
                                <Input type="number" min="1" value={formData.quantity} onChange={e => setFormData(f => ({ ...f, quantity: e.target.value }))} />
                            </div>
                            <div className="space-y-2">
                                <Label>备注</Label>
                                <textarea className="w-full min-h-[60px] rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none" value={formData.remark} onChange={e => setFormData(f => ({ ...f, remark: e.target.value }))} placeholder="申领原因..." />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting || !formData.supply_name}>{submitting ? '提交中...' : '提交申领'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="搜索用品名称..." className="pl-9 bg-white border-slate-200" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
            </div>

            <Card>
                <CardHeader><CardTitle>申领记录</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader><TableRow>
                            <TableHead>申领人</TableHead><TableHead>物品名称</TableHead><TableHead>数量</TableHead><TableHead>状态</TableHead><TableHead className="text-right">操作</TableHead>
                        </TableRow></TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground"><div className="flex items-center justify-center gap-2"><div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />加载中...</div></TableCell></TableRow>
                            ) : filtered.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">{searchQuery ? `没有找到匹配的记录` : '暂无申领记录，点击"发起申领"开始'}</TableCell></TableRow>
                            ) : filtered.map(c => (
                                <TableRow key={c.id} className="hover:bg-slate-50/50">
                                    <TableCell>{c.applicant_id}</TableCell>
                                    <TableCell className="font-medium">{c.supply_name}</TableCell>
                                    <TableCell>{c.quantity}</TableCell>
                                    <TableCell>
                                        <Badge className={`border-none ${c.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : c.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                            {c.status === 'APPROVED' ? '已通过' : c.status === 'REJECTED' ? '已驳回' : '审批中'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {c.status === 'PENDING' ? (
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" className="h-8 text-green-600 hover:bg-green-50 gap-1" onClick={() => handleAction(c.id, 'APPROVED')}><Check className="h-3.5 w-3.5" /> 通过</Button>
                                                <Button variant="outline" size="sm" className="h-8 text-red-600 hover:bg-red-50 gap-1" onClick={() => handleAction(c.id, 'REJECTED')}><X className="h-3.5 w-3.5" /> 驳回</Button>
                                            </div>
                                        ) : <span className="text-xs text-muted-foreground">已处理</span>}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default SuppliesClaimPage;
