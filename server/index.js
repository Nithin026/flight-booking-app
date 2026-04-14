require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Supabase client setup
const supabaseUrl = process.env.SUPABASE_URL || 'https://mock-url.supabase.co';
const supabaseKey = process.env.SUPABASE_ANON_KEY || 'mock-key';
const supabase = createClient(supabaseUrl, supabaseKey);

// Basic Route
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to SkyBook API' });
});

// Flights Routes
app.get('/api/flights', async (req, res) => {
  try {
    const { data: flights, error } = await supabase.from('flights').select('*');
    if (error) throw error;
    res.json(flights || []);
  } catch (error) {
    console.error('Error fetching flights:', error.message);
    res.status(500).json({ error: 'Failed to fetch flights' });
  }
});

app.get('/api/flights/:id', async (req, res) => {
  try {
    const { data: flight, error } = await supabase.from('flights').select('*').eq('id', req.params.id).single();
    if (error) throw error;
    res.json(flight);
  } catch (error) {
    console.error('Error fetching flight details:', error.message);
    res.status(500).json({ error: 'Failed to fetch flight details' });
  }
});

// User Bookings Route
app.get('/api/my-bookings/:user_id', async (req, res) => {
  try {
    const { data: bookings, error } = await supabase
      .from('bookings')
      .select('*, flights(*), payments(*)')
      .eq('user_id', req.params.user_id)
      .order('created_at', { ascending: false });
      
    if (error) throw error;
    res.json(bookings || []);
  } catch (error) {
    console.error('Error fetching user bookings:', error.message);
    res.status(500).json({ error: 'Failed to fetch user bookings' });
  }
});

app.post('/api/bookings', async (req, res) => {
  try {
    const { user_id, flight_id, passenger_name, passport_number } = req.body;
    
    // Ensure the user exists in public.users to satisfy the foreign key constraint
    // We upsert based on the user_id (which comes from Supabase Auth)
    const { error: userError } = await supabase.from('users').upsert([
      { id: user_id, full_name: passenger_name }
    ], { onConflict: 'id' });
    
    if (userError) console.warn("User upsert warning:", userError.message);

    const { data: bookingData, error: bookingError } = await supabase.from('bookings').insert([
      { user_id, flight_id, status: 'confirmed', passenger_name, passport_number }
    ]).select();
    
    if (bookingError) throw bookingError;

    // Create corresponding payment record
    const price = req.body.price || 0; // We will pass this from the frontend
    const { error: paymentError } = await supabase.from('payments').insert([
      { booking_id: bookingData[0].id, amount: price, payment_status: 'completed' }
    ]);

    if (paymentError) console.error("Payment insertion failed:", paymentError.message);

    res.status(201).json({ message: 'Booking and Payment confirmed!', data: bookingData });
  } catch (error) {
    console.error('Error creating booking:', error.message);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

app.post('/api/admin/flights', async (req, res) => {
  try {
    const { admin_password, ...flightData } = req.body;
    
    // Check Admin Password
    if (admin_password !== process.env.ADMIN_PASSWORD) {
      return res.status(403).json({ error: 'Forbidden: Invalid Admin Password' });
    }

    const { data, error } = await supabase.from('flights').insert([flightData]);
    if (error) throw error;
    res.status(201).json({ message: 'Flight added!', data });
  } catch (error) {
    console.error('Error adding flight:', error.message);
    res.status(500).json({ error: 'Failed to add flight' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
