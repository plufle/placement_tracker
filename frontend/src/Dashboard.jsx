import { useState, useEffect } from 'react';
import { fetchApplications, createApplication, updateApplication, deleteApplication, fetchStats } from './lib/api';
import { StatsCards } from './components/StatsCards';
import { ApplicationTable } from './components/ApplicationTable';
import { ApplicationForm } from './components/ApplicationForm';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, RefreshCcw } from 'lucide-react';
import { toast } from "sonner";

export default function Dashboard() {
    const [applications, setApplications] = useState([]);
    const [stats, setStats] = useState({});
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingApp, setEditingApp] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const [appsData, statsData] = await Promise.all([
                fetchApplications(),
                fetchStats()
            ]);
            setApplications(appsData);
            setStats(statsData);
        } catch (error) {
            console.error("Failed to load data:", error);
            toast.error("Failed to load data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleAddSubmit = async (data) => {
        try {
            await createApplication(data);
            setIsDialogOpen(false);
            loadData();
            toast.success("Application added successfully");
        } catch (error) {
            console.error("Failed to create application:", error);
            toast.error(error.message || "Failed to create application");
        }
    };

    const handleEditSubmit = async (data) => {
        if (!editingApp) return;
        try {
            await updateApplication(editingApp.id, data);
            setEditingApp(null);
            setIsDialogOpen(false);
            loadData();
            toast.success("Application updated successfully");
        } catch (error) {
            console.error("Failed to update application:", error);
            toast.error(error.message || "Failed to update application");
        }
    };

    const handleDelete = async (id) => {
        // We could use a custom dialog here, but keeping confirm for speed unless requested otherwise
        if (window.confirm('Are you sure you want to delete this application?')) {
            try {
                await deleteApplication(id);
                loadData();
                toast.success("Application deleted successfully");
            } catch (error) {
                console.error("Failed to delete application:", error);
                toast.error(error.message || "Failed to delete application");
            }
        }
    };

    const openAddDialog = () => {
        setEditingApp(null);
        setIsDialogOpen(true);
    };

    const openEditDialog = (app) => {
        setEditingApp(app);
        setIsDialogOpen(true);
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground mt-2">Overview of your applications.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={loadData} title="Refresh Data">
                        <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    </Button>
                    <Button onClick={openAddDialog}>
                        <Plus className="mr-2 h-4 w-4" /> Add Application
                    </Button>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>{editingApp ? 'Edit Application' : 'Add New Application'}</DialogTitle>
                                <DialogDescription>
                                    {editingApp ? 'Update the details of your application.' : 'Enter the details of the job you applied for.'}
                                </DialogDescription>
                            </DialogHeader>
                            <ApplicationForm
                                onSubmit={editingApp ? handleEditSubmit : handleAddSubmit}
                                initialData={editingApp}
                                onCancel={() => setIsDialogOpen(false)}
                            />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <StatsCards stats={stats} />

            <div className="border rounded-lg p-4 bg-card">
                <ApplicationTable
                    applications={applications}
                    onEdit={openEditDialog}
                    onDelete={handleDelete}
                />
            </div>
        </div>
    );
}
