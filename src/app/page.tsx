
"use client";

import { Header } from '@/components/layout/header';
import { BookingForm } from '@/components/booking/booking-form';
import { CalendarView } from '@/components/booking/calendar-view';
import { rooms, equipment } from '@/lib/data';
import { useBookings } from '@/hooks/useBookings';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const { bookings, loading, error } = useBookings();

  if (error) {
    return <div>Error loading bookings. Please try again later.</div>;
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto py-8">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <div className="sticky top-20">
                <h1 className="text-3xl font-bold tracking-tight text-primary font-headline">Book a Hub</h1>
                <p className="mt-2 text-muted-foreground">
                  Select a room, date, and equipment to start your next project.
                </p>
                <div className="mt-6">
                  <BookingForm rooms={rooms} equipment={equipment} />
                </div>
              </div>
            </div>
            <div className="lg:col-span-3">
              {loading ? (
                <div className="space-y-4">
                  <Skeleton className="h-96 w-full" />
                  <Skeleton className="h-24 w-full" />
                </div>
              ) : (
                <CalendarView bookings={bookings} rooms={rooms} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
