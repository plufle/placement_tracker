import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { DialogFooter } from "@/components/ui/dialog";

export function ApplicationForm({ onSubmit, initialData, onCancel }) {
    const [formData, setFormData] = useState({
        company_name: '',
        role: '',
        package: '',
        status: 'Applied',
        applied_date: new Date().toISOString().split('T')[0],
        notes: ''
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                applied_date: initialData.applied_date ? new Date(initialData.applied_date).toISOString().split('T')[0] : ''
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleStatusChange = (value) => {
        setFormData(prev => ({ ...prev, status: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="company_name" className="text-right">
                    Company
                </Label>
                <Input
                    id="company_name"
                    name="company_name"
                    value={formData.company_name}
                    onChange={handleChange}
                    className="col-span-3"
                    required
                />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role" className="text-right">
                    Role
                </Label>
                <Input
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="col-span-3"
                    required
                />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="package" className="text-right">
                    Package
                </Label>
                <Input
                    id="package"
                    name="package"
                    value={formData.package}
                    onChange={handleChange}
                    className="col-span-3"
                    placeholder="e.g. 12 LPA"
                />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-right">
                    Status
                </Label>
                <div className="col-span-3">
                    <Select onValueChange={handleStatusChange} value={formData.status}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Applied">Applied</SelectItem>
                            <SelectItem value="OA Received">OA Received</SelectItem>
                            <SelectItem value="Interview Scheduled">Interview Scheduled</SelectItem>
                            <SelectItem value="Offer">Offer</SelectItem>
                            <SelectItem value="Rejected">Rejected</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="applied_date" className="text-right">
                    Date
                </Label>
                <div className="col-span-3 relative">
                    <Input
                        id="applied_date"
                        name="applied_date"
                        type="date"
                        value={formData.applied_date}
                        onChange={handleChange}
                        className="block w-full"
                        onClick={(e) => e.target.showPicker && e.target.showPicker()}
                    />
                    <CalendarIcon
                        className="absolute right-3 top-2.5 h-5 w-5 text-muted-foreground cursor-pointer pointer-events-none"
                    />
                </div>
            </div>
            <DialogFooter>
                {onCancel && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}
                <Button type="submit">Save application</Button>
            </DialogFooter>
        </form>
    );
}
