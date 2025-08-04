
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Check, ChevronsUpDown, Loader2, Sparkles, User, Mail, Clock, CalendarDays, Briefcase } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import type { Room, Equipment } from '@/lib/types';
import { getBookingReview, createBookingRequest } from '@/lib/actions';
import type { ReviewBookingRequestOutput } from '@/ai/flows/review-booking-request';
import { ScrollArea } from '../ui/scroll-area';

interface BookingFormProps {
  rooms: Room[];
  equipment: Equipment[];
}

const bookingFormSchema = z.object({
  requesterName: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  project: z.string({ required_error: 'Please select a project.' }),
  roomId: z.string({ required_error: 'Please select a room.' }),
  date: z.date({ required_error: 'A date is required.' }),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Invalid time format (e.g., 14:30).' }),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Invalid time format (e.g., 16:00).' }),
  equipment: z.array(z.string()).optional(),
  specialInstructions: z.string().max(200, {message: 'Instructions cannot exceed 200 characters.'}).optional(),
});

const projects = ["Hubs", "Orchestra", "Bait Aloud"];

export function BookingForm({ rooms, equipment }: BookingFormProps) {
  const { toast } = useToast();
  const [isReviewing, setIsReviewing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiReview, setAiReview] = useState<ReviewBookingRequestOutput | null>(null);

  const form = useForm<z.infer<typeof bookingFormSchema>>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      requesterName: '',
      project: '',
      roomId: '',
      date: undefined,
      startTime: '',
      endTime: '',
      equipment: [],
      specialInstructions: '',
    },
  });

  const handleReview = async (values: z.infer<typeof bookingFormSchema>) => {
    setIsReviewing(true);
    setAiReview(null);

    const { date, startTime, endTime, ...rest } = values;
    const startDateTime = new Date(date);
    const [startHour, startMinute] = startTime.split(':').map(Number);
    startDateTime.setHours(startHour, startMinute, 0, 0);

    const endDateTime = new Date(date);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    endDateTime.setHours(endHour, endMinute, 0, 0);

    const reviewInput = {
      ...rest,
      roomId: values.roomId,
      startTime: startDateTime.toISOString(),
      endTime: endDateTime.toISOString(),
      equipmentList: values.equipment || [],
    };
    
    const result = await getBookingReview(reviewInput);
    
    if (result.success) {
      setAiReview(result.data);
      toast({
        title: 'Review Complete',
        description: 'AI analysis is ready. Please review and submit.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Review Failed',
        description: result.error,
      });
    }

    setIsReviewing(false);
  };
  
  const onSubmit = async (values: z.infer<typeof bookingFormSchema>) => {
    setIsSubmitting(true);
    const result = await createBookingRequest(values);
    setIsSubmitting(false);

    if (result.success) {
      toast({
        title: 'Request Submitted!',
        description: 'Your booking request has been sent for approval.',
        variant: 'default',
        className: 'bg-primary text-primary-foreground'
      });
      form.reset();
      setAiReview(null);
    } else {
       toast({
        variant: 'destructive',
        title: 'Submission Failed',
        description: result.error,
      });
    }
  };

  const isActionDisabled = isReviewing || isSubmitting;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(aiReview ? onSubmit : handleReview)} className="space-y-4">
          <Card className='overflow-hidden'>
            <CardHeader className="bg-muted/50">
                <CardTitle>Request Details</CardTitle>
                <CardDescription>Fill in your information and desired booking time.</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
                <FormField
                  control={form.control}
                  name="requesterName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input placeholder="John Doe" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="project"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <SelectValue placeholder="Select a project" className="pl-9" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {projects.map(p => (
                            <SelectItem key={p} value={p}>{p}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="roomId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a room" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <ScrollArea className="h-60">
                            {rooms.map(room => (
                              <SelectItem key={room.id} value={room.id}>{room.name}</SelectItem>
                            ))}
                          </ScrollArea>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                           <FormControl>
                                <Button variant={"outline"} className={cn( "w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground" )}>
                                    {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                    <CalendarDays className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                           </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date) => date < new Date(new Date().setHours(0,0,0,0))}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="startTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Time</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input type="time" {...field} className="pl-9" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="endTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Time</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input type="time" {...field} className="pl-9" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="equipment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Equipment</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button variant="outline" role="combobox" className="w-full justify-between font-normal">
                              {field.value && field.value.length > 0 ? `${field.value.length} item(s) selected` : "Select equipment..."}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                          <Command>
                            <CommandInput placeholder="Search equipment..." />
                            <CommandList>
                              <CommandEmpty>No equipment found.</CommandEmpty>
                              <CommandGroup>
                                {equipment.map((item) => (
                                  <CommandItem
                                    key={item.id}
                                    value={item.id}
                                    onSelect={() => {
                                      const selected = field.value || [];
                                      const newValue = selected.includes(item.id)
                                        ? selected.filter((id) => id !== item.id)
                                        : [...selected, item.id];
                                      field.onChange(newValue);
                                    }}
                                  >
                                    <Check
                                      className={cn( "mr-2 h-4 w-4", field.value?.includes(item.id) ? "opacity-100" : "opacity-0" )}
                                    />
                                    {item.name}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="specialInstructions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Special Instructions</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="e.g., specific microphone placement..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </CardContent>
            <CardFooter className='p-6'>
                <Button type="submit" className="w-full" disabled={isActionDisabled} style={{backgroundColor: aiReview ? 'hsl(var(--primary))' : 'hsl(var(--accent))', color: aiReview ? 'hsl(var(--primary-foreground))' : 'hsl(var(--accent-foreground))'}}>
                  {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Submitting...</> : isReviewing ? ( <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Reviewing...</> ) : aiReview ? ( 'Confirm and Submit Request' ) : ( <><Sparkles className="mr-2 h-4 w-4" />Review Request with AI</> )}
                </Button>
            </CardFooter>
          </Card>

        {aiReview && (
          <Card className="bg-secondary border-primary/20 animate-in fade-in-50 duration-500">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-primary font-headline"><Sparkles className="text-accent"/> AI-Powered Review</CardTitle>
              <CardDescription>Our AI has reviewed your request. Please check the details below before submitting.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
                <div> <h4 className="font-semibold">Completeness</h4> <p className="text-muted-foreground">{aiReview.completenessCheck}</p> </div>
                <div> <h4 className="font-semibold">Conflicts</h4> <p className="text-muted-foreground">{aiReview.conflictCheck}</p> </div>
                <div> <h4 className="font-semibold">Resource Availability</h4> <p className="text-muted-foreground">{aiReview.resourceAvailability}</p> </div>
                <div> <h4 className="font-semibold">Overall Recommendation</h4> <p className="text-muted-foreground">{aiReview.overallRecommendation}</p> </div>
            </CardContent>
          </Card>
        )}
      </form>
    </Form>
  );
}
