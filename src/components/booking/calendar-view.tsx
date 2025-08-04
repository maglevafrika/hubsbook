
"use client";

import { useState } from 'react';
import { Calendar } from "@/components/ui/calendar";
import type { BookingRequest, Room } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format, isSameDay } from 'date-fns';
import { ScrollArea } from '../ui/scroll-area';

interface CalendarViewProps {
  bookings: BookingRequest[];
  rooms: Room[];
}

export function CalendarView({ bookings, rooms }: CalendarViewProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());

  const approvedBookings = bookings.filter(b => b.status === 'approved');

  const modifiers = {
    booked: approvedBookings.map(b => b.startTime),
  };

  const modifiersStyles = {
    booked: { 
      color: 'hsl(var(--accent-foreground))',
      backgroundColor: 'hsl(var(--accent))',
      borderRadius: '0.25rem',
    },
  };

  const selectedDayBookings = date
    ? approvedBookings.filter(b => isSameDay(b.startTime, date)).sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
    : [];
  
  const getRoomName = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId);
    return room ? room.name : "Unknown Room";
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-primary font-headline">Availability Calendar</CardTitle>
        <CardDescription>View approved bookings. Select a date to see details.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6 lg:flex-row lg:items-start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          className="rounded-md border"
          modifiers={modifiers}
          modifiersStyles={modifiersStyles}
        />
        <ScrollArea className="flex-1 self-stretch h-96">
            <h3 className="text-lg font-semibold mb-4 font-headline">
                Schedule for {date ? format(date, 'PPP') : 'selected date'}
            </h3>
            {selectedDayBookings.length > 0 ? (
                <ul className="space-y-3 pr-4">
                    {selectedDayBookings.map(booking => (
                        <li key={booking.id} className="p-3 bg-secondary rounded-md border border-transparent hover:border-primary/20 transition-colors">
                            <p className="font-semibold text-primary">{getRoomName(booking.roomId)}</p>
                            <p className="text-sm text-secondary-foreground">
                                {format(booking.startTime, 'p')} - {format(booking.endTime, 'p')}
                            </p>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="flex items-center justify-center h-full">
                    <p className="text-muted-foreground mt-4">No bookings for this day.</p>
                </div>
            )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
