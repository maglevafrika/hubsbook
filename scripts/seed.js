
require('dotenv').config({ path: '.env.local' });
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { rooms, equipment } = require('../dist/lib/data');

// Use a service account
const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);

initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

const initialBookings = [
    {
      id: 'booking-1',
      requesterName: 'Alice Johnson',
      project: 'Hubs',
      roomId: rooms[0].id,
      startTime: new Date(new Date().setDate(new Date().getDate() + 2)),
      endTime: new Date(new Date(new Date().setDate(new Date().getDate() + 2)).setHours(new Date().getHours() + 2)),
      equipment: [equipment[0].id, equipment[3].id],
      specialInstructions: 'Need assistance with camera setup.',
      status: 'pending',
    },
    {
      id: 'booking-2',
      requesterName: 'Bob Williams',
      project: 'Orchestra',
      roomId: rooms[2].id,
      startTime: new Date(new Date().setDate(new Date().getDate() + 3)),
      endTime: new Date(new Date(new Date().setDate(new Date().getDate() + 3)).setHours(new Date().getHours() + 4)),
      equipment: [equipment[1].id, equipment[5].id, equipment[6].id],
      specialInstructions: '',
      status: 'pending',
    },
    {
      id: 'booking-3',
      requesterName: 'Charlie Brown',
      project: 'Bait Aloud',
      roomId: rooms[5].id,
      startTime: new Date(new Date().setDate(new Date().getDate() + 1)),
      endTime: new Date(new Date(new Date().setDate(new Date().getDate() + 1)).setHours(new Date().getHours() + 1)),
      equipment: [],
      specialInstructions: 'Just need the room.',
      status: 'approved',
    },
    {
      id: 'booking-4',
      requesterName: 'Diana Prince',
      project: 'Hubs',
      roomId: rooms[10].id,
      startTime: new Date(new Date().setDate(new Date().getDate() + 4)),
      endTime: new Date(new Date(new Date().setDate(new Date().getDate() + 4)).setHours(new Date().getHours() + 3)),
      equipment: [equipment[2].id],
      specialInstructions: 'Piano needs to be tuned.',
      status: 'rejected',
    },
];

async function seedBookings() {
  const bookingsCollection = db.collection('bookings');
  console.log('Seeding bookings...');

  for (const booking of initialBookings) {
    const { id, ...bookingData } = booking;
    await bookingsCollection.doc(id).set(bookingData);
    console.log(`Seeded booking ${id}`);
  }

  console.log('Seeding complete.');
}

seedBookings().catch(console.error);
