import React, { useState } from 'react';
import { Settings, Plus, Workflow, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface WorkflowItem {
    id: string; name: string; desc: string; steps: number; type: string;
}

const WorkflowPage: React.FC = () => {
    const [flows, setFlows] = useState<WorkflowItem[]>([
        { id: 'wf-1', name: '报销审批流程', desc: '财务报销申请的审批流程', steps: 3, type: '财务' },
        { id: 'wf-2', name: '用车审批流程', desc: '公务用车申请的审批流程', steps: 2, type: '行政' },
        { id: 'wf-3', name: '用品申领流程', desc: '办公用品申领的审批流程', steps: 2, type: '行政' },
    ]);
    const [createOpen, setCreateOpen] = useState(false);
    const [configOpen, setConfigOpen] = useState<string | null>(null);
    const [formData, setFormData] = useState({ name: '', desc: '', type: '行政', steps: '2' });

    const handleCreate = () => {
        if (!formData.name) return;
        const newFlow: WorkflowItem = {
            id: `wf-${Date.now()}`, name: formData.name, desc: formData.desc,
            steps: parseInt(formData.steps) || 2, type: formData.type,
        };
        setFlows(prev => [...prev, newFlow]);
        setCreateOpen(false);
        setFormData({ name: '', desc: '', type: '行政', steps: '2' });
    };

    const handleDelete = (id: string) => {
        if (!confirm('确定要删除该流程吗？')) return;
        setFlows(prev => prev.filter(f => f.id !== id));
    };

    const currentFlow = configOpen ? flows.find(f => f.id === configOpen) : null;

    const typeColors: Record<string, string> = {
        '财务': 'bg-blue-100 text-blue-700',
        '行政': 'bg-green-100 text-green-700',
        '项目': 'bg-purple-100 text-purple-700',
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">流程审批管理</h1>
                    <p className="text-sm text-muted-foreground">配置和管理各类业务审批流程。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2"><Plus className="h-4 w-4" /> 新建流程</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[420px]">
                        <DialogHeader>
                            <DialogTitle>新建审批流程</DialogTitle>
                            <DialogDescription>配置新的审批流程。</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="space-y-2"><Label>流程名称 *</Label><Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="如：采购审批流程" /></div>
                            <div className="space-y-2"><Label>流程描述</Label><textarea className="w-full min-h-[60px] rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none" value={formData.desc} onChange={e => setFormData(f => ({ ...f, desc: e.target.value }))} placeholder="描述审批流程..." /></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>流程类型</Label>
                                    <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.type} onChange={e => setFormData(f => ({ ...f, type: e.target.value }))}>
                                        <option value="财务">财务</option><option value="行政">行政</option><option value="项目">项目</option>
                                    </select>
                                </div>
                                <div className="space-y-2"><Label>审批步骤数</Label><Input type="number" min="1" max="10" value={formData.steps} onChange={e => setFormData(f => ({ ...f, steps: e.target.value }))} /></div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={!formData.name}>确认创建</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {flows.map(flow => (
                    <Card key={flow.id} className="hover:shadow-md transition-shadow group">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base">{flow.name}</CardTitle>
                                <Badge className={`border-none text-xs ${typeColors[flow.type] || 'bg-slate-100 text-slate-700'}`}>{flow.type}</Badge>
                            </div>
                            <CardDescription>{flow.desc}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Workflow className="h-4 w-4" />
                                    <span>{flow.steps} 个审批步骤</span>
                                </div>
                                <div className="flex gap-1">
                                    <Button variant="outline" size="sm" onClick={() => setConfigOpen(flow.id)}>
                                        <Settings className="h-3.5 w-3.5 mr-1" /> 配置
                                    </Button>
                                    <Button variant="ghost" size="sm" className="text-destructive hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDelete(flow.id)}>
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Config Dialog */}
            <Dialog open={!!configOpen} onOpenChange={open => !open && setConfigOpen(null)}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>流程配置 — {currentFlow?.name}</DialogTitle>
                        <DialogDescription>配置审批节点和流程规则。</DialogDescription>
                    </DialogHeader>
                    {currentFlow && (
                        <div className="space-y-4 py-4">
                            <div className="text-sm text-muted-foreground mb-2">审批步骤:</div>
                            {Array.from({ length: currentFlow.steps }, (_, i) => (
                                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border">
                                    <div className="flex items-center justify-center h-7 w-7 rounded-full bg-primary text-white text-xs font-medium">{i + 1}</div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">审批节点 {i + 1}</p>
                                        <p className="text-xs text-muted-foreground">{i === 0 ? '部门主管审批' : i === 1 ? '财务审核' : '总经理审批'}</p>
                                    </div>
                                    <Badge variant="outline" className="text-xs">{i < currentFlow.steps - 1 ? '依次审批' : '最终审批'}</Badge>
                                </div>
                            ))}
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfigOpen(null)}>关闭</Button>
                        <Button onClick={() => setConfigOpen(null)}>保存配置</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default WorkflowPage;
