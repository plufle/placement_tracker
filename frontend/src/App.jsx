import { useState, useEffect } from 'react';
import { fetchApplications, createApplication, updateApplication, deleteApplication, fetchStats } from './lib/api';
import { StatsCards } from './components/StatsCards';
import { ApplicationTable } from './components/ApplicationTable';
import { ApplicationForm } from './components/ApplicationForm';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from 'lucide-react';
import { RefreshCcw } from 'lucide-react';

function App() {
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
    } catch (error) {
      console.error("Failed to create application:", error);
    }
  };

  const handleEditSubmit = async (data) => {
    if (!editingApp) return;
    try {
      await updateApplication(editingApp.id, data);
      setEditingApp(null);
      setIsDialogOpen(false);
      loadData();
    } catch (error) {
      console.error("Failed to update application:", error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this application?')) {
      try {
        await deleteApplication(id);
        loadData();
      } catch (error) {
        console.error("Failed to delete application:", error);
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
    <div className="min-h-screen bg-background text-foreground p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Placement Tracker</h1>
            <p className="text-muted-foreground mt-2">Track your job applications and interview progress.</p>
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

        {/* Stats */}
        <StatsCards stats={stats} />

        {/* Main Content */}
        <div className="border rounded-lg p-4 bg-card">
          <ApplicationTable
            applications={applications}
            onEdit={openEditDialog}
            onDelete={handleDelete}
          />
        </div>

      </div>
    </div>
  );
}

export default App;
