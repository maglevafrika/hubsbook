export interface Room {
  id: string;
  name: string;
  capacity: number;
  features: string[];
  imageUrl: string;
  dataAiHint: string;
}

export interface Equipment {
  id: string;
  name: string;
  type: 'instrument' | 'audio' | 'video';
  imageUrl: string;
  dataAiHint: string;
}

export type BookingStatus = 'pending' | 'approved' | 'rejected';

export interface BookingRequest {
  id: string;
  requesterName: string;
  project: string;
  roomId: string;
  startTime: Date;
  endTime: Date;
  equipment: string[];
  specialInstructions: string;
  status: BookingStatus;
}
