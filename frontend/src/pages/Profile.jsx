import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { updateProfile, uploadResume, updateTheme } from "../lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogsTab } from "@/components/LogsTab";
import { Info } from "lucide-react";

export default function Profile() {
    const { user, updateUser, logout } = useAuth();
    const [loading, setLoading] = useState(false);
    const [showTooltip, setShowTooltip] = useState(false);

    // Profile State
    const [profileData, setProfileData] = useState({
        name: "",
        college: "",
        degree: "",
        cgpa: "",
        arrears_history: 0,
        standing_arrears: 0
    });

    // Settings State
    const [settingsData, setSettingsData] = useState({
        currentPassword: "",
        newPassword: "",
        theme: "light"
    });
    const [resume, setResume] = useState(null);

    useEffect(() => {
        if (user) {
            setProfileData({
                name: user.name || "",
                college: user.college || "",
                degree: user.degree || "",
                cgpa: user.cgpa || "",
                arrears_history: user.arrears_history || 0,
                standing_arrears: user.standing_arrears || 0
            });
            setSettingsData(prev => ({ ...prev, theme: user.theme_preference || "light" }));
        }
    }, [user]);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await updateProfile(profileData);
            updateUser(res.user);
            toast.success("Profile updated successfully");
        } catch (error) {
            toast.error(error.message || "Failed to update profile");
        } finally {
            setLoading(false);
        }
    };

    const handleSettingsUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = {
                theme_preference: settingsData.theme
            };
            if (settingsData.newPassword) {
                // Regex validation
                const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
                if (!passwordRegex.test(settingsData.newPassword)) {
                    toast.error("New password does not meet security requirements");
                    setLoading(false);
                    return;
                }
                data.currentPassword = settingsData.currentPassword;
                data.newPassword = settingsData.newPassword;
            }

            const res = await updateProfile(data);

            if (res.requireLogin) {
                toast.success("Password updated. Please login again.");
                logout(); // This will clear context and redirect
            } else {
                updateUser(res.user);
                toast.success("Settings updated successfully");
                setSettingsData(prev => ({ ...prev, currentPassword: "", newPassword: "" }));
            }
        } catch (error) {
            toast.error(error.message || "Failed to update settings");
        } finally {
            setLoading(false);
        }
    };

    const handleResumeUpload = async (e) => {
        e.preventDefault();
        if (!resume) return;
        setLoading(true);
        const formData = new FormData();
        formData.append("resume", resume);
        try {
            const res = await uploadResume(formData);
            updateUser({ resume_url: res.resumeUrl });
            toast.success("Resume uploaded successfully");
        } catch (error) {
            toast.error(error.message || "Failed to upload resume");
        } finally {
            setLoading(false);
        }
    };

    const toggleTheme = (checked) => {
        const newTheme = checked ? "dark" : "light";
        setSettingsData(prev => ({ ...prev, theme: newTheme }));

        // Immediate save
        const saveTheme = async () => {
            try {
                // Don't set global loading here to avoid freezing UI
                await updateTheme(newTheme);
                // No need to updateUser(res.user) if API doesn't return user, but context update is good.
                // updateTheme backend returns { message }.
                // Context user already has theme_preference updated? No.
                // We should manually update context user.
                updateUser({ theme_preference: newTheme });
                toast.success("Theme updated");
            } catch (e) {
                console.error(e);
                toast.error("Failed to save theme");
                // Revert only on error
                setSettingsData(prev => ({ ...prev, theme: user.theme_preference }));
            }
        }
        saveTheme();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold">User Profile</h1>

            <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="details">Profile Details</TabsTrigger>
                    <TabsTrigger value="settings">Account Settings</TabsTrigger>
                    <TabsTrigger value="logs">Activity Logs</TabsTrigger>
                </TabsList>

                <TabsContent value="details">
                    <Card>
                        <CardHeader>
                            <CardTitle>Personal Information</CardTitle>
                            <CardDescription>Update your academic and personal details.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleProfileUpdate} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input id="name" value={profileData.name} onChange={(e) => setProfileData({ ...profileData, name: e.target.value })} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" value={user?.email} disabled className="bg-muted" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="college">College Name</Label>
                                        <Input id="college" value={profileData.college} onChange={(e) => setProfileData({ ...profileData, college: e.target.value })} placeholder="e.g. XYZ Institute of Technology" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="degree">Degree & Branch</Label>
                                        <Input id="degree" value={profileData.degree} onChange={(e) => setProfileData({ ...profileData, degree: e.target.value })} placeholder="e.g. B.Tech CSE" />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="cgpa">CGPA (out of 10)</Label>
                                        <Input id="cgpa" type="number" step="0.01" value={profileData.cgpa} onChange={(e) => setProfileData({ ...profileData, cgpa: e.target.value })} placeholder="e.g. 8.5" />
                                    </div>
                                    <div className="space-y-2">
                                        {/* Placeholder for layout balance if needed */}
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="arrears_history">History of Arrears</Label>
                                        <Input id="arrears_history" type="number" value={profileData.arrears_history} onChange={(e) => setProfileData({ ...profileData, arrears_history: parseInt(e.target.value) || 0 })} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="standing_arrears">Standing Arrears</Label>
                                        <Input id="standing_arrears" type="number" value={profileData.standing_arrears} onChange={(e) => setProfileData({ ...profileData, standing_arrears: parseInt(e.target.value) || 0 })} />
                                    </div>
                                </div>
                                <div className="space-y-2 pt-4 border-t">
                                    <h3 className="text-lg font-medium">Resume</h3>
                                    <div className="space-y-2">
                                        <Label htmlFor="resume">Resume File (PDF/DOCX)</Label>
                                        <Input id="resume" type="file" onChange={(e) => setResume(e.target.files[0])} />
                                    </div>
                                    {user?.resume_url && (
                                        <div className="text-sm">
                                            Current Resume: <a href={`http://localhost:5000${user.resume_url}`} target="_blank" rel="noreferrer" className="text-primary hover:underline">View File</a>
                                        </div>
                                    )}
                                    <Button type="button" variant="secondary" onClick={handleResumeUpload} disabled={loading || !resume} className="mt-2">Upload Resume</Button>
                                </div>
                                <div className="pt-4 border-t">
                                    <Button type="submit" disabled={loading}>Save Profile</Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="settings">
                    <Card>
                        <CardHeader>
                            <CardTitle>Account Settings</CardTitle>
                            <CardDescription>Manage your password, resume, and preferences.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Theme Section */}
                            <div className="flex items-center justify-between p-4 border rounded-lg">
                                <div className="space-y-0.5">
                                    <Label className="text-base">Dark Mode</Label>
                                    <p className="text-sm text-muted-foreground">Enable dark mode for the application.</p>
                                </div>
                                <Switch
                                    checked={settingsData.theme === 'dark'}
                                    onCheckedChange={toggleTheme}
                                />
                            </div>

                            {/* Password Section */}
                            <div className="space-y-4 p-4 border rounded-lg">
                                <h3 className="text-lg font-medium">Change Password</h3>
                                <form onSubmit={handleSettingsUpdate} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="currentPassword">Current Password</Label>
                                        <Input
                                            id="currentPassword"
                                            type="password"
                                            value={settingsData.currentPassword}
                                            onChange={(e) => setSettingsData({ ...settingsData, currentPassword: e.target.value })}
                                            placeholder="Required to change password"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2">
                                            <Label htmlFor="newPassword">New Password</Label>
                                            <div
                                                className="relative"
                                                onMouseEnter={() => setShowTooltip(true)}
                                                onMouseLeave={() => setShowTooltip(false)}
                                            >
                                                <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                                                {showTooltip && (
                                                    <div className="absolute bottom-full mb-2 left-0 w-64 p-2 bg-popover text-popover-foreground text-xs rounded border shadow-md z-50">
                                                        Password must contain:
                                                        <ul className="list-disc pl-4 mt-1 space-y-1">
                                                            <li>At least 8 characters</li>
                                                            <li>One uppercase letter</li>
                                                            <li>One lowercase letter</li>
                                                            <li>One number</li>
                                                            <li>One special character (@$!%*?&)</li>
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                        <Input
                                            id="newPassword"
                                            type="password"
                                            value={settingsData.newPassword}
                                            onChange={(e) => setSettingsData({ ...settingsData, newPassword: e.target.value })}
                                        />
                                    </div>
                                    <Button type="submit" disabled={loading || !settingsData.newPassword}>Update Password</Button>
                                </form>
                            </div>



                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="logs">
                    <LogsTab />
                </TabsContent>
            </Tabs>
        </div>
    );
}
