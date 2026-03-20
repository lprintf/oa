import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Filter, MoreHorizontal, User as UserIcon, Trash2, Eye, Pencil } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
    Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger
} from '@/components/ui/dialog';
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

interface Project {
    id: number;
    name: string;
    code: string;
    customer_name: string;
    supervisor_name: string;
    participants: string[];
    start_date: string;
    end_date: string;
    status: string;
}

interface Customer { id: number; name: string; }

const ProjectList = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [createOpen, setCreateOpen] = useState(false);
    const [editItem, setEditItem] = useState<Project | null>(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '', code: '', customer_id: '', start_date: '', end_date: '', status: 'planning', description: '',
    });

    const resetForm = () => setFormData({ name: '', code: '', customer_id: '', start_date: '', end_date: '', status: 'planning', description: '' });

    const fetchProjects = useCallback(() => {
        setLoading(true);
        fetch('/api/projects/')
            .then(res => res.json())
            .then(data => { setProjects(data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    useEffect(() => {
        fetchProjects();
        fetch('/api/customers/').then(r => r.json()).then(setCustomers).catch(() => { });
    }, [fetchProjects]);

    const handleCreate = async () => {
        if (!formData.name || !formData.code || !formData.customer_id || !formData.start_date) return;
        setSubmitting(true);
        try {
            await fetch('/api/projects/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, customer_id: parseInt(formData.customer_id) }),
            });
            setCreateOpen(false);
            resetForm();
            fetchProjects();
        } finally { setSubmitting(false); }
    };

    const handleEdit = (p: Project) => {
        setEditItem(p);
        setFormData({
            name: p.name, code: p.code, customer_id: '', start_date: p.start_date || '',
            end_date: p.end_date || '', status: p.status, description: '',
        });
    };

    const handleUpdate = async () => {
        if (!editItem || !formData.name || !formData.code || !formData.start_date) return;
        setSubmitting(true);
        try {
            await fetch(`/api/projects/${editItem.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, customer_id: parseInt(formData.customer_id) || 1 }),
            });
            setEditItem(null);
            resetForm();
            fetchProjects();
        } finally { setSubmitting(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('确定要删除该项目吗？此操作不可恢复。')) return;
        await fetch(`/api/projects/${id}`, { method: 'DELETE' });
        fetchProjects();
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'in_progress': return 'bg-blue-100 text-blue-700 border-none';
            case 'planning': return 'bg-amber-100 text-amber-700 border-none';
            case 'completed': return 'bg-emerald-100 text-emerald-700 border-none';
            default: return 'bg-slate-100 text-slate-700 border-none';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'in_progress': return '进行中';
            case 'planning': return '规划中';
            case 'completed': return '已完成';
            default: return status;
        }
    };

    const filteredProjects = projects.filter(p =>
        !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.code.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">项目清单</h1>
                    <p className="text-sm text-muted-foreground">管理并追踪公司所有正在运行的项目。</p>
                </div>
                <Dialog open={createOpen} onOpenChange={o => { setCreateOpen(o); if (!o) resetForm(); }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2 bg-primary hover:bg-primary/90"><Plus className="h-4 w-4" /> 新建项目</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                        <DialogHeader>
                            <DialogTitle>新建项目</DialogTitle>
                            <DialogDescription>填写项目信息后提交创建。</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>项目名称 *</Label>
                                    <Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="输入项目名称" />
                                </div>
                                <div className="space-y-2">
                                    <Label>项目编号 *</Label>
                                    <Input value={formData.code} onChange={e => setFormData(f => ({ ...f, code: e.target.value }))} placeholder="如 BH-2024-004" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>客户 *</Label>
                                    <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.customer_id} onChange={e => setFormData(f => ({ ...f, customer_id: e.target.value }))}>
                                        <option value="">选择客户</option>
                                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <Label>状态</Label>
                                    <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.status} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}>
                                        <option value="planning">规划中</option>
                                        <option value="in_progress">进行中</option>
                                        <option value="completed">已完成</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>开始日期 *</Label>
                                    <Input type="date" value={formData.start_date} onChange={e => setFormData(f => ({ ...f, start_date: e.target.value }))} />
                                </div>
                                <div className="space-y-2">
                                    <Label>结束日期</Label>
                                    <Input type="date" value={formData.end_date} onChange={e => setFormData(f => ({ ...f, end_date: e.target.value }))} />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>项目描述</Label>
                                <textarea className="w-full min-h-[80px] rounded-md border border-input bg-transparent px-3 py-2 text-sm resize-none" value={formData.description} onChange={e => setFormData(f => ({ ...f, description: e.target.value }))} placeholder="输入项目描述信息..." />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setCreateOpen(false)}>取消</Button>
                            <Button onClick={handleCreate} disabled={submitting}>{submitting ? '提交中...' : '确认创建'}</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="搜索项目名称/编号..." className="pl-9 bg-white border-slate-200" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                </div>
                <Button variant="outline" className="gap-2 bg-white border-slate-200">
                    <Filter className="h-4 w-4" /> 更多筛选
                </Button>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-slate-50/50">
                        <TableRow>
                            <TableHead className="font-medium text-slate-600">项目编号</TableHead>
                            <TableHead className="font-medium text-slate-600">项目名称</TableHead>
                            <TableHead className="font-medium text-slate-600">客户名称</TableHead>
                            <TableHead className="font-medium text-slate-600">负责人</TableHead>
                            <TableHead className="font-medium text-slate-600">参与人员</TableHead>
                            <TableHead className="font-medium text-slate-600">开始日期</TableHead>
                            <TableHead className="font-medium text-slate-600">状态</TableHead>
                            <TableHead className="text-right font-medium text-slate-600">操作</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-primary border-t-transparent" />
                                        <span>正在加载项目数据...</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : filteredProjects.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                                    {searchQuery ? `没有找到匹配 "${searchQuery}" 的项目` : '暂无项目数据'}
                                </TableCell>
                            </TableRow>
                        ) : filteredProjects.map((project) => (
                            <TableRow key={project.id} className="hover:bg-slate-50/50 transition-colors">
                                <TableCell className="font-mono text-xs text-slate-500">{project.code}</TableCell>
                                <TableCell className="font-medium">{project.name}</TableCell>
                                <TableCell className="text-slate-600">{project.customer_name}</TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <div className="h-6 w-6 rounded-full bg-slate-100 flex items-center justify-center">
                                            <UserIcon className="h-3 w-3 text-slate-500" />
                                        </div>
                                        <span className="text-sm">{project.supervisor_name}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center -space-x-2">
                                        {project.participants?.slice(0, 3).map((p, i) => (
                                            <div key={i} title={p} className="h-6 w-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[10px] font-medium text-slate-600">
                                                {p.substring(0, 1)}
                                            </div>
                                        ))}
                                        {project.participants?.length > 3 && (
                                            <div className="h-6 w-6 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-[10px] text-slate-500">
                                                +{project.participants.length - 3}
                                            </div>
                                        )}
                                        {(!project.participants || project.participants.length === 0) && (
                                            <span className="text-xs text-slate-400">未指定</span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-600">{project.start_date}</TableCell>
                                <TableCell>
                                    <Badge className={`${getStatusVariant(project.status)} pointer-events-none`}>
                                        <div className={`h-1.5 w-1.5 rounded-full mr-1.5 ${project.status === 'in_progress' ? 'bg-blue-500' :
                                            project.status === 'planning' ? 'bg-amber-500' : 'bg-emerald-500'
                                            }`} />
                                        {getStatusLabel(project.status)}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-slate-100">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-36">
                                            <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => { setSelectedProject(project); setDetailOpen(true); }}>
                                                <Eye className="h-4 w-4" /> 详情
                                            </DropdownMenuItem>
                                            <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => handleEdit(project)}>
                                                <Pencil className="h-4 w-4" /> 修改
                                            </DropdownMenuItem>
                                            <DropdownMenuItem className="cursor-pointer text-destructive focus:text-destructive gap-2" onClick={() => handleDelete(project.id)}>
                                                <Trash2 className="h-4 w-4" /> 删除
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Detail Dialog */}
            <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>项目详情</DialogTitle>
                    </DialogHeader>
                    {selectedProject && (
                        <div className="space-y-4 py-2">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-muted-foreground mb-1">项目编号</p>
                                    <p className="text-sm font-mono">{selectedProject.code}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground mb-1">状态</p>
                                    <Badge className={`${getStatusVariant(selectedProject.status)}`}>{getStatusLabel(selectedProject.status)}</Badge>
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">项目名称</p>
                                <p className="text-sm font-medium">{selectedProject.name}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-muted-foreground mb-1">客 户</p>
                                    <p className="text-sm">{selectedProject.customer_name}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground mb-1">负责人</p>
                                    <p className="text-sm">{selectedProject.supervisor_name}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-muted-foreground mb-1">开始日期</p>
                                    <p className="text-sm">{selectedProject.start_date}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground mb-1">结束日期</p>
                                    <p className="text-sm">{selectedProject.end_date || '未设定'}</p>
                                </div>
                            </div>
                            <div>
                                <p className="text-xs text-muted-foreground mb-1">参与人员</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {selectedProject.participants?.map((p, i) => (
                                        <span key={i} className="text-xs px-2 py-1 bg-slate-100 rounded-full">{p}</span>
                                    )) || <span className="text-xs text-slate-400">无</span>}
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={!!editItem} onOpenChange={o => { if (!o) { setEditItem(null); resetForm(); } }}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>修改项目</DialogTitle>
                        <DialogDescription>修改项目 {editItem?.code} 的信息。</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>项目名称 *</Label>
                                <Input value={formData.name} onChange={e => setFormData(f => ({ ...f, name: e.target.value }))} placeholder="输入项目名称" />
                            </div>
                            <div className="space-y-2">
                                <Label>项目编号 *</Label>
                                <Input value={formData.code} onChange={e => setFormData(f => ({ ...f, code: e.target.value }))} placeholder="如 BH-2024-004" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>状态</Label>
                                <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.status} onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}>
                                    <option value="planning">规划中</option><option value="in_progress">进行中</option><option value="completed">已完成</option>
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>客户</Label>
                                <select className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm" value={formData.customer_id} onChange={e => setFormData(f => ({ ...f, customer_id: e.target.value }))}>
                                    <option value="">选择客户</option>
                                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>开始日期 *</Label>
                                <Input type="date" value={formData.start_date} onChange={e => setFormData(f => ({ ...f, start_date: e.target.value }))} />
                            </div>
                            <div className="space-y-2">
                                <Label>结束日期</Label>
                                <Input type="date" value={formData.end_date} onChange={e => setFormData(f => ({ ...f, end_date: e.target.value }))} />
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setEditItem(null); resetForm(); }}>取消</Button>
                        <Button onClick={handleUpdate} disabled={submitting || !formData.name || !formData.code}>{submitting ? '保存中...' : '保存修改'}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default ProjectList;
