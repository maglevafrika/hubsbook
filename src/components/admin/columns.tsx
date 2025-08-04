
"use client"

import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, CheckCircle, XCircle, Clock, Info, ShieldCheck, ShieldX } from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { BookingRequest, Room } from "@/lib/types"

interface ColumnsProps {
    rooms: Room[];
    onStatusChange: (bookingId: string, status: 'approved' | 'rejected') => void;
}

export const columns = ({ rooms, onStatusChange }: ColumnsProps): ColumnDef<BookingRequest>[] => [
  {
    accessorKey: "requesterName",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          Requester
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => {
        return (
            <div className="flex flex-col">
                <span className="font-medium">{row.original.requesterName}</span>
                <span className="text-sm text-muted-foreground">{row.original.project}</span>
            </div>
        )
    }
  },
  {
    accessorKey: "roomId",
    header: "Details",
    cell: ({ row }) => {
        const { roomId, equipment, specialInstructions } = row.original;
        const room = rooms.find(r => r.id === roomId);
        return (
            <div className="flex items-center">
                <div className="flex flex-col">
                    <span className="font-semibold">{room?.name || 'Unknown Room'}</span>
                    <span className="text-sm text-muted-foreground">
                        {equipment.length > 0 ? `${equipment.length} equipment item(s)` : 'No equipment'}
                    </span>
                </div>
                {specialInstructions && (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="icon" className="ml-2 h-8 w-8">
                                    <Info className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">{specialInstructions}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                )}
            </div>
        )
    }
  },
  {
    accessorKey: "startTime",
    header: "Date & Time",
    cell: ({ row }) => {
        const { startTime, endTime } = row.original;
        return (
            <div>
                <div>{format(startTime, 'MMM d, yyyy')}</div>
                <div className="text-muted-foreground text-sm">{`${format(startTime, 'p')} - ${format(endTime, 'p')}`}</div>
            </div>
        )
    }
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
        const status = row.original.status;
        const Icon = status === 'approved' ? CheckCircle : status === 'rejected' ? XCircle : Clock;
        let variant: "default" | "destructive" | "secondary" = "secondary";
        if (status === 'approved') variant = 'default';
        if (status === 'rejected') variant = 'destructive';

        return (
            <Badge variant={variant} className="capitalize whitespace-nowrap">
                <Icon className="mr-1.5 h-3.5 w-3.5" />
                {status}
            </Badge>
        )
    }
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const booking = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onStatusChange(booking.id, 'approved')} disabled={booking.status === 'approved'}>
                <ShieldCheck className="mr-2 h-4 w-4" />
                Approve
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onStatusChange(booking.id, 'rejected')} disabled={booking.status === 'rejected'}>
                <ShieldX className="mr-2 h-4 w-4" />
                Reject
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(booking.id)}
            >
              Copy booking ID
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]
