import React, { useEffect, useState, useCallback } from 'react';
import { Package, Search, Pencil } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

interface Supply {
    id: number;
    name: string;
    category: string;
    unit: string;
    stock: number;
}

const SuppliesPage: React.FC = () => {
    const [supplies, setSupplies] = useState<Supply[]>([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [editItem, setEditItem] = useState<Supply | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [formData, setFormData] = useState({ name: '', category: '办公耗材', unit: '个', stock: '0' });

    const fetchSupplies = useCallback(() => {
        setLoading(true);
        fetch('/api/affairs/supplies')
            .then(res => res.json())
            .then(data => { setSupplies(data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    useEffect(() => { fetchSupplies(); }, [fetchSupplies]);

    const resetForm = () => setFormData({ name: '', category: '办公耗材', unit: '个', stock: '0' });

    const handleCreate = async () => {
        if (!formData.name) return;
        setSubmitting(true);
        try {
            await fetch('/api/affairs/supplies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, stock: parseInt(formData.stock) || 0 }),
            });
            setCreateOpen(false);
            resetForm();
            fetchSupplies();
        } finally { setSubmitting(false); }
    };

    const handleEdit = (item: Supply) => {
        setEditItem(item);
        setFormData({ name: item.name, category: item.category, unit: item.unit, stock: String(item.stock) });
    };

    const handleUpdate = async () => {
        if (!editItem || !formData.name) return;
        setSubmitting(true);
        try {
            await fetch(`/api/affairs/supplies/${editItem.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, stock: parseInt(formData.stock) || 0 }),
            });
            setEditItem(null);
            resetForm();
            fetchSupplies();
        } finally { setSubmitting(false); }
    };

    const filtered = supplies.filter(s =>
        !searchQuery || s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getCategoryColor = (cat: string) => {
        switch (cat) {
            case '办公耗材': return 'bg-blue-50 text-blue-700';
            case '书写工具': return 'bg-purple-50 text-purple-700';
            case '办公用品': return 'bg-green-50 text-green-700';
            default: return 'bg-slate-50 text-slate-700';
        }
    };

    const renderForm = () => (
        <div className="grid gap-4 py-4">
            <div className="space-y-2">
                <Label>用品名称 *</Label>
                <Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="如：A4 打印纸" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label>类别</Label>
                    <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.category} onChange={e => setFormData(f => ({ ...f, category: e.target.value }))}>
                        <option>办公耗材</option><option>书写工具</option><option>办公用品</option><option>电子设备</option><option>清洁用品</option>
                    </select>
                </div>
                <div className="space-y-2">
                    <Label>单位</Label>
                    <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.unit} onChange={e => setFormData(f => ({ ...f, unit: e.target.value }))}>
                        <option>个</option><option>箱</option><option>支</option><option>盒</option><option>台</option><option>瓶</option>
                    </select>
                </div>
            </div>
            <div className="space-y-2">
                <Label>库存数量</Label>
                <Input type="number" min="0" value={formData.stock} onChange={e => setFormData(f => ({ ...f, stock: e.target.value }))} />
            </div>
        </div>
    );

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">用品管理</h1>
                    <p className="text-sm text-muted-foreground">管理办公用品的库存信息。共 {supplies.length} 项用品。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={(o) => { setCreateOpen(o); if (!o) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Package className="h-4 w-4" /> 新增用品</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[420px]">
                        <DialogHeader>
                            <DialogTitle>新增用品</DialogTitle>
                            <DialogDescription>添加新的办公用品到库存。</DialogDescription>
                        </DialogHeader>
                        {renderForm()}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting || !formData.name}>{submitting ? '提交中...' : '确认添加'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="搜索用品名称/类别..." className="pl-9 bg-white border-slate-200" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
            </div>

            <Card>
                <CardHeader><CardTitle>用品列表</CardTitle></CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>名称</TableHead>
                                <TableHead>类别</TableHead>
                                <TableHead>单位</TableHead>
                                <TableHead>库存</TableHead>
                                <TableHead className="text-right">操作</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    <div className="flex items-center justify-center gap-2"><div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />加载中...</div>
                                </TableCell></TableRow>
                            ) : filtered.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    {searchQuery ? `没有找到匹配 "${searchQuery}" 的用品` : '暂无用品数据'}
                                </TableCell></TableRow>
                            ) : filtered.map(item => (
                                <TableRow key={item.id} className="hover:bg-slate-50/50">
                                    <TableCell className="font-medium">{item.name}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className={`${getCategoryColor(item.category)} border-none text-xs`}>{item.category}</Badge>
                                    </TableCell>
                                    <TableCell>{item.unit}</TableCell>
                                    <TableCell>
                                        <span className={`font-medium ${item.stock <= 10 ? 'text-red-500' : item.stock <= 50 ? 'text-amber-500' : 'text-emerald-600'}`}>
                                            {item.stock}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" className="h-8 gap-1 text-blue-600 hover:bg-blue-50" onClick={() => handleEdit(item)}>
                                            <Pencil className="h-3.5 w-3.5" /> 修改
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Edit Dialog */}
            <Dialog open={!!editItem} onOpenChange={(o) => { if (!o) { setEditItem(null); resetForm(); } }}>
                <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader>
                        <DialogTitle>修改用品</DialogTitle>
                        <DialogDescription>修改用品 #{editItem?.id} 的信息。</DialogDescription>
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

export default SuppliesPage;
