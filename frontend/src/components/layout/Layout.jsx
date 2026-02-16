import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut, User, Settings as SettingsIcon } from "lucide-react";
import { toast } from "sonner";

export default function Layout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            toast.success("Logged out");
            navigate("/login");
        } catch (error) {
            toast.error("Failed to logout");
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <header className="border-b bg-card">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link to="/" className="text-xl font-bold">Placement Tracker</Link>
                    <div className="flex items-center gap-4">
                        {user && (
                            <>
                                <span className="text-sm text-muted-foreground hidden sm:inline">Welcome, {user.name}</span>
                                <Button variant="ghost" size="icon" asChild>
                                    <Link to="/profile" title="Profile">
                                        <User className="h-4 w-4" />
                                    </Link>
                                </Button>
                                <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
                                    <LogOut className="h-4 w-4" />
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </header>
            <main className="container mx-auto py-8">
                <Outlet />
            </main>
        </div>
    );
}
