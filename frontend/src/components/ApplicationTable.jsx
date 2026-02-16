import React from 'react';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2, Edit } from "lucide-react";

const getStatusColor = (status) => {
    switch (status) {
        case 'Applied': return 'secondary'; // Gray/Blue
        case 'OA Received': return 'secondary';
        case 'Interview Scheduled': return 'default'; // Using default (primary) for now, or custom class
        case 'Offer': return 'outline'; // Need specific colors, will use inline styles or custom classes for exact requirements
        case 'Rejected': return 'destructive';
        default: return 'secondary';
    }
};

const getStatusStyle = (status) => {
    switch (status) {
        case 'Interview Scheduled': return 'bg-orange-500 hover:bg-orange-600 text-white border-transparent';
        case 'OA Received': return 'bg-blue-500 hover:bg-blue-600 text-white border-transparent';
        case 'Offer': return 'bg-green-500 hover:bg-green-600 text-white border-transparent';
        case 'Rejected': return 'bg-red-500 hover:bg-red-600 text-white border-transparent';
        default: return 'bg-gray-500 hover:bg-gray-600 text-white border-transparent';
    }
}

export function ApplicationTable({ applications, onEdit, onDelete }) {
    return (
        <Table>
            <TableCaption>A list of your recent job applications.</TableCaption>
            <TableHeader>
                <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Package</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {applications.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                            No applications found. Add one to get started!
                        </TableCell>
                    </TableRow>
                ) : (
                    applications.map((app) => (
                        <TableRow key={app.id}>
                            <TableCell className="font-medium">{app.company_name}</TableCell>
                            <TableCell>{app.role}</TableCell>
                            <TableCell>{app.package}</TableCell>
                            <TableCell>
                                <Badge className={getStatusStyle(app.status)} variant="outline">
                                    {app.status}
                                </Badge>
                            </TableCell>
                            <TableCell>{new Date(app.applied_date).toLocaleDateString()}</TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" onClick={() => onEdit(app)}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => onDelete(app.id)} className="text-destructive hover:text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    );
}
