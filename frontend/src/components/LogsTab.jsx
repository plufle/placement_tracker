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
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Loader2, RefreshCw, Search } from "lucide-react";
import { fetchActivityLogs } from "@/lib/api";

export function LogsTab() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');

    const loadLogs = async () => {
        setLoading(true);
        try {
            console.log("Fetching logs...", { page, search, filter });
            const data = await fetchActivityLogs({ page, limit: 10, search, filter });
            console.log("Logs fetched:", data);
            setLogs(data.logs || []);
            setTotalPages(data.totalPages || 1);
        } catch (err) {
            console.error("Failed to fetch logs:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(loadLogs, 300); // Debounce search
        return () => clearTimeout(timer);
    }, [page, search, filter]);

    const handleRefresh = () => {
        loadLogs();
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
                            <SelectItem value="Login Failed">Login Failed</SelectItem>
                            <SelectItem value="Password Change">Password Change</SelectItem>
                            <SelectItem value="Theme Change">Theme Change</SelectItem>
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
