
"use client";

import { Header } from '@/components/layout/header';
import { Dashboard } from '@/components/admin/dashboard';
import { useBookings } from '@/hooks/useBookings';
import { rooms, equipment } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminPage() {
  const { bookings, loading, error } = useBookings();

  if (error) {
    return <div>Error loading bookings. Please try again later.</div>;
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header />
      <main className="flex-1">
        <div className="container mx-auto py-8">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl font-bold tracking-tight text-primary font-headline">Admin Dashboard</CardTitle>
                    <CardDescription>
                        Manage all incoming booking and equipment requests.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                       <div className="space-y-4">
                         <Skeleton className="h-12 w-full" />
                         <Skeleton className="h-48 w-full" />
                       </div>
                    ) : (
                      <Dashboard bookings={bookings} rooms={rooms} equipment={equipment} />
                    )}
                </CardContent>
            </Card>
        </div>
      </main>
    </div>
  );
}
