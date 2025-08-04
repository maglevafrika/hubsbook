
'use server';

/**
 * @fileOverview This file defines a Genkit flow for reviewing booking requests using AI.
 *
 * - reviewBookingRequest - An async function that takes a booking request as input and returns a review with potential issues.
 * - ReviewBookingRequestInput - The input type for the reviewBookingRequest function, representing the booking request details.
 * - ReviewBookingRequestOutput - The output type for the reviewBookingRequest function, providing a review of the booking request.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReviewBookingRequestInputSchema = z.object({
  roomId: z.string().describe('The ID of the room being requested.'),
  startTime: z.string().describe('The requested start time for the booking (ISO format).'),
  endTime: z.string().describe('The requested end time for the booking (ISO format).'),
  equipmentList: z.array(z.string()).describe('A list of equipment IDs requested for the booking.'),
  requesterName: z.string().describe('The name of the person making the booking request.'),
  project: z.string().describe('The name of the project for the booking request.'),
  specialInstructions: z.string().optional().describe('Any special instructions or notes for the booking.'),
});
export type ReviewBookingRequestInput = z.infer<typeof ReviewBookingRequestInputSchema>;

const ReviewBookingRequestOutputSchema = z.object({
  completenessCheck: z.string().describe('An assessment of whether all required information is present in the booking request.'),
  conflictCheck: z.string().describe('An analysis of potential conflicts with existing bookings or resource availability.'),
  resourceAvailability: z.string().describe('A summary of the availability of the requested resources (room, equipment).'),
  overallRecommendation: z.string().describe('An overall recommendation to approve or reject the request, and the reasoning behind that recommendation.'),
});
export type ReviewBookingRequestOutput = z.infer<typeof ReviewBookingRequestOutputSchema>;

export async function reviewBookingRequest(input: ReviewBookingRequestInput): Promise<ReviewBookingRequestOutput> {
  return reviewBookingRequestFlow(input);
}

const reviewBookingRequestPrompt = ai.definePrompt({
  name: 'reviewBookingRequestPrompt',
  input: {schema: ReviewBookingRequestInputSchema},
  output: {schema: ReviewBookingRequestOutputSchema},
  prompt: `You are an AI assistant that reviews booking requests for a recording studio hub.

You analyze the booking request based on the information provided and highlight any potential issues or conflicts.
Your review should include:
- A completeness check to ensure all required information is present.
- A conflict check to identify any overlaps with existing bookings or resource unavailability.
- An assessment of resource availability for the requested room and equipment.
- An overall recommendation to approve or reject the request, along with clear reasoning.

Booking Request Details:
Room ID: {{{roomId}}}
Start Time: {{{startTime}}}
End Time: {{{endTime}}}
Equipment List: {{#each equipmentList}}{{{this}}}, {{/each}}
Requester Name: {{{requesterName}}}
Project: {{{project}}}
Special Instructions: {{{specialInstructions}}}

Review:`, 
});

const reviewBookingRequestFlow = ai.defineFlow(
  {
    name: 'reviewBookingRequestFlow',
    inputSchema: ReviewBookingRequestInputSchema,
    outputSchema: ReviewBookingRequestOutputSchema,
  },
  async input => {
    const {output} = await reviewBookingRequestPrompt(input);
    return output!;
  }
);
