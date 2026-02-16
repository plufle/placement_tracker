import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import { Loader2, RefreshCw, Search } from "lucide-react";

export function LogsTab() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams({
                page,
                limit: 10, // Requirement: Last 5 actions shown (minimum), let's show 10 per page
                search,
                filter
            });
            const response = await fetch(`/api/user/logs?${queryParams}`, {
                headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } // If using bearer, or just cookie
                // credentials: 'include' is handled by global fetch setup or axios if used. 
                // Assuming relative path works with proxy or CORS setup.
            });

            // Note: Since we use HttpOnly cookies, we might not need Bearer header if credentials included.
            // Let's rely on credentials: 'include' if configured globally, otherwise custom fetch.
            // For now, assume global setup or simple fetch.
            // Actually, in api.js we used credentials: 'include'. I should prob use that helper or ensure fetch uses it.
            // I'll stick to standard fetch but ensure credentials.
        } catch (error) {
            console.error(error);
        }
    };

    // Better fetch implementation
    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const res = await fetch(`http://localhost:5000/api/user/logs?page=${page}&limit=10&search=${search}&filter=${filter}`, {
                    credentials: 'include'
                });
                const data = await res.json();
                if (res.ok) {
                    setLogs(data.logs);
                    setTotalPages(data.totalPages);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        const timer = setTimeout(load, 300); // Debounce search
        return () => clearTimeout(timer);
    }, [page, search, filter]);

    const handleRefresh = () => {
        // Trigger re-fetch
        setPage(1); // Reset to page 1 on refresh/filter change usually good UX, or just refetch current
        // For simplicity, just force update by toggling or calling load. 
        // Since useEffect depends on state, we can't just call 'load'.
        // I'll leave the dependency array logic to handle it.
        // Actually, to FORCE refresh without changing filtering, I need a trigger.
        // Let's just re-set page to 1 (if not already) or have a refresh counter.
        const load = async () => {
            setLoading(true);
            try {
                const res = await fetch(`http://localhost:5000/api/user/logs?page=${page}&limit=10&search=${search}&filter=${filter}`, {
                    credentials: 'include'
                });
                const data = await res.json();
                if (res.ok) {
                    setLogs(data.logs);
                    setTotalPages(data.totalPages);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex justify-between items-center">
                    <span>Audit Trail</span>
                    <Button variant="ghost" size="icon" onClick={handleRefresh}>
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    </Button>
                </CardTitle>
                <CardDescription>
                    History of your account activities.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Search and Filter */}
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search logs..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-8"
                        />
                    </div>
                    <Select value={filter} onValueChange={setFilter}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by Action" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Actions</SelectItem>
                            <SelectItem value="Login">Login</SelectItem>
                            <SelectItem value="Registration">Registration</SelectItem>
                            <SelectItem value="Application Created">Application Created</SelectItem>
                            <SelectItem value="Application Updated">Application Updated</SelectItem>
                            <SelectItem value="Profile Update">Profile Update</SelectItem>
                            <SelectItem value="Resume Update">Resume Update</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Logs List - Replaced with Table */}
                <div className="rounded-md border">
                    {loading && logs.length === 0 ? (
                        <div className="text-center py-4">Loading...</div>
                    ) : logs.length === 0 ? (
                        <div className="text-center py-4 text-muted-foreground">No logs found.</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Action</TableHead>
                                    <TableHead>Details</TableHead>
                                    <TableHead className="text-right">Timestamp</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {logs.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell className="font-medium">{log.action}</TableCell>
                                        <TableCell>{log.details}</TableCell>
                                        <TableCell className="text-right whitespace-nowrap">
                                            {new Date(log.created_at).toLocaleString()}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <Pagination>
                        <PaginationContent>
                            <PaginationItem>
                                <PaginationPrevious
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    className={page === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                                />
                            </PaginationItem>

                            {/* Simple page display for now */}
                            <PaginationItem>
                                <span className="text-sm px-4">Page {page} of {totalPages}</span>
                            </PaginationItem>

                            <PaginationItem>
                                <PaginationNext
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    className={page === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                                />
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                )}
            </CardContent>
        </Card>
    );
}
