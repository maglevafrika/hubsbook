
"use client";

import { useState } from 'react';
import { DataTable } from './data-table';
import { columns } from './columns';
import type { BookingRequest, Room, Equipment } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { updateBookingStatus } from '@/lib/actions';


interface DashboardProps {
    bookings: BookingRequest[];
    rooms: Room[];
    equipment: Equipment[];
}

export function Dashboard({ bookings, rooms, equipment }: DashboardProps) {
    const { toast } = useToast();

    const handleStatusChange = async (bookingId: string, status: 'approved' | 'rejected') => {
        const result = await updateBookingStatus(bookingId, status);
        if (result.success) {
            toast({
                title: `Booking ${status}`,
                description: `The request has been successfully ${status}.`,
            })
        } else {
            toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: result.error,
            });
        }
    };

    const dynamicColumns = columns({ rooms, onStatusChange: handleStatusChange });

    return (
        <DataTable columns={dynamicColumns} data={bookings} />
    )
}
