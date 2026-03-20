import { useEffect, useState } from 'react';
import { Package, Receipt, Car, Check, X } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Supply {
    id: number;
    name: string;
    category: string;
    unit: string;
    stock: number;
}

interface Reimbursement {
    id: number;
    title: string;
    amount: number;
    applicant_id: string;
    status: string;
}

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
    start_time: string;
    end_time: string;
    reason: string;
    status: string;
}

const AffairsPage = () => {
    const [supplies, setSupplies] = useState<Supply[]>([]);
    const [reimbursements, setReimbursements] = useState<Reimbursement[]>([]);
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [vehicleRequests, setVehicleRequests] = useState<VehicleRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [isReimbOpen, setIsReimbOpen] = useState(false);
    const [isVehicleReqOpen, setIsVehicleReqOpen] = useState(false);

    // Form states
    const [reimbTitle, setReimbTitle] = useState('');
    const [reimbAmount, setReimbAmount] = useState('');
    const [reqVehicleId, setReqVehicleId] = useState('');
    const [reqReason, setReqReason] = useState('');

    const fetchData = () => {
        setLoading(true);
        Promise.all([
            fetch('/api/affairs/supplies').then(res => res.json()),
            fetch('/api/affairs/reimbursements').then(res => res.json()),
            fetch('/api/affairs/vehicles').then(res => res.json()),
            fetch('/api/affairs/vehicles/requests').then(res => res.json())
        ]).then(([sData, rData, vData, vrData]) => {
            setSupplies(sData);
            setReimbursements(rData);
            setVehicles(vData);
            setVehicleRequests(vrData);
            setLoading(false);
        }).catch(err => {
            console.error('Failed to fetch affairs data', err);
            setLoading(false);
        });
    }

    useEffect(() => {
        fetchData();
    }, []);

    const submitReimbursement = async () => {
        await fetch('/api/affairs/reimbursements', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                title: reimbTitle,
                amount: parseFloat(reimbAmount),
                applicant_id: 'U001',
                remark: ''
            })
        });
        setIsReimbOpen(false);
        fetchData();
    };

    const submitVehicleRequest = async () => {
        await fetch('/api/affairs/vehicles/requests', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                applicant_id: 'U001',
                vehicle_id: parseInt(reqVehicleId),
                start_time: new Date().toISOString(),
                end_time: new Date(Date.now() + 86400000).toISOString(),
                reason: reqReason
            })
        });
        setIsVehicleReqOpen(false);
        fetchData();
    };

    const handleAction = async (type: 'reimbursements' | 'vehicles/requests', id: number, action: string) => {
        await fetch(`/api/affairs/${type}/${id}/action`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: 'U001',
                action: action,
                remark: 'Processed via Dashboard'
            })
        });
        fetchData();
    };

    const renderStatusBadge = (status: string) => {
        switch (status) {
            case 'APPROVED': return <Badge className="bg-green-500">已通过</Badge>;
            case 'REJECTED': return <Badge variant="destructive">已驳回</Badge>;
            case 'PENDING': return <Badge variant="secondary">审批中</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">综合事务</h1>
                <p className="text-muted-foreground">统筹办公用品申领、车辆调度及财务报销流程。</p>
            </div>

            <Tabs defaultValue="supplies" className="w-full">
                <TabsList className="grid w-full max-w-md grid-cols-3">
                    <TabsTrigger value="supplies" className="gap-2">
                        <Package className="h-4 w-4" /> 办公用品
                    </TabsTrigger>
                    <TabsTrigger value="reimbursements" className="gap-2">
                        <Receipt className="h-4 w-4" /> 报销管理
                    </TabsTrigger>
                    <TabsTrigger value="vehicles" className="gap-2">
                        <Car className="h-4 w-4" /> 车辆管理
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="supplies" className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {loading ? (
                            <div className="col-span-full py-20 text-center text-muted-foreground">加载中...</div>
                        ) : supplies.map((item) => (
                            <Card key={item.id} className="hover:shadow-md transition-shadow">
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">{item.name}</CardTitle>
                                    <Package className="h-4 w-4 text-muted-foreground" />
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">{item.stock} {item.unit}</div>
                                    <p className="text-xs text-muted-foreground">
                                        类别: {item.category}
                                    </p>
                                    <div className="mt-4">
                                        <Button variant="outline" size="sm" className="w-full">申领物资</Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>

                <TabsContent value="reimbursements" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <div>
                                <CardTitle>报销审批</CardTitle>
                                <CardDescription>管理所有待处理及已完成的报销申请。</CardDescription>
                            </div>
                            <Dialog open={isReimbOpen} onOpenChange={setIsReimbOpen}>
                                <DialogTrigger asChild>
                                    <Button size="sm">发起申请</Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>新建报销申请</DialogTitle>
                                        <DialogDescription>填写账单明细提交财务审核。</DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="title" className="text-right">费用名目</Label>
                                            <Input id="title" value={reimbTitle} onChange={(e) => setReimbTitle(e.target.value)} className="col-span-3" placeholder="如：参加技术大会差旅费" />
                                        </div>
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="amount" className="text-right">报销金额</Label>
                                            <Input id="amount" type="number" value={reimbAmount} onChange={(e) => setReimbAmount(e.target.value)} className="col-span-3" placeholder="¥ 0.00" />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button onClick={submitReimbursement}>提交申请</Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>标题</TableHead>
                                        <TableHead>金额</TableHead>
                                        <TableHead>申请人</TableHead>
                                        <TableHead>状态</TableHead>
                                        <TableHead className="text-right">审批操作</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {reimbursements.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">{item.title}</TableCell>
                                            <TableCell>¥{item.amount.toFixed(2)}</TableCell>
                                            <TableCell>{item.applicant_id}</TableCell>
                                            <TableCell>{renderStatusBadge(item.status)}</TableCell>
                                            <TableCell className="text-right">
                                                {item.status === 'PENDING' && (
                                                    <div className="flex justify-end gap-2">
                                                        <Button variant="outline" size="icon" className="h-8 w-8 text-green-600" onClick={() => handleAction('reimbursements', item.id, 'APPROVED')}><Check className="h-4 w-4" /></Button>
                                                        <Button variant="outline" size="icon" className="h-8 w-8 text-red-600" onClick={() => handleAction('reimbursements', item.id, 'REJECTED')}><X className="h-4 w-4" /></Button>
                                                    </div>
                                                )}
                                                {item.status !== 'PENDING' && <span className="text-xs text-muted-foreground">已处理</span>}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {reimbursements.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">暂无报销记录</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="vehicles" className="mt-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {vehicles.map((v) => (
                            <Card key={v.id}>
                                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                                    <CardTitle className="text-lg">{v.plate_number}</CardTitle>
                                    <Badge variant={v.status === 'available' ? 'default' : 'secondary'}>{v.status === 'available' ? '空闲' : '使用中'}</Badge>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground mb-4">车型: {v.model}</p>
                                    <Dialog open={isVehicleReqOpen} onOpenChange={setIsVehicleReqOpen}>
                                        <DialogTrigger asChild>
                                            <Button variant="outline" size="sm" className="w-full" onClick={() => setReqVehicleId(v.id.toString())} disabled={v.status !== 'available'}>
                                                派车申请
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>派车申请单</DialogTitle>
                                                <DialogDescription>申请调用公车 {v.plate_number} ({v.model})。</DialogDescription>
                                            </DialogHeader>
                                            <div className="grid gap-4 py-4">
                                                <div className="grid grid-cols-4 items-center gap-4">
                                                    <Label htmlFor="reason" className="text-right">用车事由</Label>
                                                    <Input id="reason" value={reqReason} onChange={(e) => setReqReason(e.target.value)} className="col-span-3" placeholder="如：接送重要外宾" />
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <Button onClick={submitVehicleRequest}>提交申请</Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>派车审批记录</CardTitle>
                            <CardDescription>管理所有的公车调用请求。</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>车辆 ID</TableHead>
                                        <TableHead>事由</TableHead>
                                        <TableHead>申请人</TableHead>
                                        <TableHead>状态</TableHead>
                                        <TableHead className="text-right">审批操作</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {vehicleRequests.map((item) => (
                                        <TableRow key={item.id}>
                                            <TableCell>#{item.vehicle_id}</TableCell>
                                            <TableCell className="font-medium">{item.reason}</TableCell>
                                            <TableCell>{item.applicant_id}</TableCell>
                                            <TableCell>{renderStatusBadge(item.status)}</TableCell>
                                            <TableCell className="text-right">
                                                {item.status === 'PENDING' && (
                                                    <div className="flex justify-end gap-2">
                                                        <Button variant="outline" size="icon" className="h-8 w-8 text-green-600" onClick={() => handleAction('vehicles/requests', item.id, 'APPROVED')}><Check className="h-4 w-4" /></Button>
                                                        <Button variant="outline" size="icon" className="h-8 w-8 text-red-600" onClick={() => handleAction('vehicles/requests', item.id, 'REJECTED')}><X className="h-4 w-4" /></Button>
                                                    </div>
                                                )}
                                                {item.status !== 'PENDING' && <span className="text-xs text-muted-foreground">已处理</span>}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {vehicleRequests.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">暂无派车记录</TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default AffairsPage;
