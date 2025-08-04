
"use server";

import { z } from "zod";
import { collection, addDoc, updateDoc, doc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { reviewBookingRequest, ReviewBookingRequestInput } from '@/ai/flows/review-booking-request';

const FormSchema = z.object({
  roomId: z.string().min(1),
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  equipmentList: z.array(z.string()),
  requesterName: z.string().min(1),
  project: z.string().min(1),
  specialInstructions: z.string().optional(),
});

export async function getBookingReview(formData: ReviewBookingRequestInput) {
  try {
    const validatedData = FormSchema.parse(formData);
    const review = await reviewBookingRequest(validatedData);
    return { success: true, data: review };
  } catch (error) {
    console.error(error);
    if (error instanceof z.ZodError) {
      return { success: false, error: "Invalid form data.", details: error.flatten() };
    }
    return { success: false, error: "Failed to get review from AI. Please ensure all fields are filled correctly." };
  }
}

const CreateBookingSchema = z.object({
  requesterName: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  project: z.string({ required_error: 'Please select a project.' }),
  roomId: z.string({ required_error: 'Please select a room.' }),
  date: z.date({ required_error: 'A date is required.' }),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Invalid time format (e.g., 14:30).' }),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, { message: 'Invalid time format (e.g., 16:00).' }),
  equipment: z.array(z.string()).optional(),
  specialInstructions: z.string().max(200, {message: 'Instructions cannot exceed 200 characters.'}).optional(),
});


export async function createBookingRequest(values: z.infer<typeof CreateBookingSchema>) {
  try {
    const { date, startTime, endTime, ...rest } = values;

    const startDateTime = new Date(date);
    const [startHour, startMinute] = startTime.split(':').map(Number);
    startDateTime.setHours(startHour, startMinute, 0, 0);

    const endDateTime = new Date(date);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    endDateTime.setHours(endHour, endMinute, 0, 0);

    await addDoc(collection(db, "bookings"), {
      ...rest,
      startTime: Timestamp.fromDate(startDateTime),
      endTime: Timestamp.fromDate(endDateTime),
      equipment: values.equipment || [],
      status: 'pending'
    });
    return { success: true };
  } catch (error) {
    console.error("Error creating booking request:", error);
    return { success: false, error: "Failed to create booking request." };
  }
}

export async function updateBookingStatus(bookingId: string, status: 'approved' | 'rejected') {
    try {
        const bookingRef = doc(db, "bookings", bookingId);
        await updateDoc(bookingRef, { status });
        return { success: true };
    } catch(error) {
        console.error("Error updating booking status:", error);
        return { success: false, error: "Failed to update booking status." };
    }
}
