import React, { useEffect, useState, useCallback } from 'react';
import { Car, Check, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Vehicle {
    id: number;
    plate_number: string;
    model: string;
    status: string;
}

interface VehicleRequest {
    id: number;
    applicant_id: string;
    vehicle_id: number;
    reason: string;
    status: string;
    start_time: string;
    end_time: string;
}

const VehiclesPage: React.FC = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [requests, setRequests] = useState<VehicleRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({ vehicle_id: '', reason: '', applicant_id: 'U001', start_time: '', end_time: '' });

    const fetchData = useCallback(() => {
        setLoading(true);
        Promise.all([
            fetch('/api/affairs/vehicles').then(r => r.json()),
            fetch('/api/affairs/vehicles/requests').then(r => r.json()),
        ]).then(([v, vr]) => {
            setVehicles(v);
            setRequests(vr);
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleCreate = async () => {
        if (!formData.vehicle_id || !formData.reason || !formData.start_time || !formData.end_time) return;
        setSubmitting(true);
        try {
            await fetch('/api/affairs/vehicles/requests', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, vehicle_id: parseInt(formData.vehicle_id) }),
            });
            setCreateOpen(false);
            setFormData({ vehicle_id: '', reason: '', applicant_id: 'U001', start_time: '', end_time: '' });
            fetchData();
        } finally { setSubmitting(false); }
    };

    const handleAction = async (id: number, action: string) => {
        const label = action === 'APPROVED' ? '通过' : '驳回';
        if (!confirm(`确定要${label}此用车申请吗？`)) return;
        await fetch(`/api/affairs/vehicles/requests/${id}/action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: 'U001', action, remark: '' })
        });
        fetchData();
    };

    const getVehiclePlate = (id: number) => vehicles.find(v => v.id === id)?.plate_number || `#${id}`;

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">车辆管理</h1>
                    <p className="text-sm text-muted-foreground">管理公司车辆及用车申请记录。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Car className="h-4 w-4" /> 用车申请</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[420px]">
                        <DialogHeader>
                            <DialogTitle>用车申请</DialogTitle>
                            <DialogDescription>选择车辆并填写用车信息。</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                                <Label>选择车辆 *</Label>
                                <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.vehicle_id} onChange={e => setFormData(f => ({ ...f, vehicle_id: e.target.value }))}>
                                    <option value="">请选择车辆</option>
                                    {vehicles.filter(v => v.status === 'available').map(v => (
                                        <option key={v.id} value={v.id}>{v.plate_number} - {v.model}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>用车事由 *</Label>
                                <Input value={formData.reason} onChange={e => setFormData(f => ({ ...f, reason: e.target.value }))} placeholder="如：外出拜访客户" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>开始时间 *</Label>
                                    <Input type="datetime-local" value={formData.start_time} onChange={e => setFormData(f => ({ ...f, start_time: e.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                    <Label>结束时间 *</Label>
                                    <Input type="datetime-local" value={formData.end_time} onChange={e => setFormData(f => ({ ...f, end_time: e.target.value }))} />
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting || !formData.vehicle_id || !formData.reason}>{submitting ? '提交中...' : '提交申请'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? (
                    <div className="col-span-full py-12 text-center text-muted-foreground">
                        <div className="flex items-center justify-center gap-2">
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" /> 加载中...
                        </div>
                    </div>
                ) : vehicles.length === 0 ? (
                    <div className="col-span-full py-12 text-center text-muted-foreground">暂无车辆数据</div>
                ) : vehicles.map(v => (
                    <Card key={v.id} className="hover:shadow-md transition-shadow">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-lg">{v.plate_number}</CardTitle>
                            <Badge className={`${v.status === 'available' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'} border-none`}>
                                <div className={`h-1.5 w-1.5 rounded-full mr-1.5 ${v.status === 'available' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                {v.status === 'available' ? '空闲' : '使用中'}
                            </Badge>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">车型: {v.model}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>用车申请记录</CardTitle>
                    <CardDescription>管理所有的用车申请。</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>车辆</TableHead>
                                <TableHead>事由</TableHead>
                                <TableHead>申请人</TableHead>
                                <TableHead>状态</TableHead>
                                <TableHead className="text-right">操作</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {requests.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">暂无用车记录</TableCell>
                                </TableRow>
                            ) : requests.map(r => (
                                <TableRow key={r.id} className="hover:bg-slate-50/50">
                                    <TableCell className="font-mono text-sm">{getVehiclePlate(r.vehicle_id)}</TableCell>
                                    <TableCell className="font-medium">{r.reason}</TableCell>
                                    <TableCell>{r.applicant_id}</TableCell>
                                    <TableCell>
                                        <Badge className={`border-none ${r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : r.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                            {r.status === 'APPROVED' ? '已通过' : r.status === 'REJECTED' ? '已驳回' : '审批中'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {r.status === 'PENDING' ? (
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" className="h-8 text-green-600 hover:bg-green-50 gap-1" onClick={() => handleAction(r.id, 'APPROVED')}>
                                                    <Check className="h-3.5 w-3.5" /> 通过
                                                </Button>
                                                <Button variant="outline" size="sm" className="h-8 text-red-600 hover:bg-red-50 gap-1" onClick={() => handleAction(r.id, 'REJECTED')}>
                                                    <X className="h-3.5 w-3.5" /> 驳回
                                                </Button>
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

export default VehiclesPage;
