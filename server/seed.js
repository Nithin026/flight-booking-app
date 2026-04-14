require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

const generateFutureDate = (daysAhead, hoursAdded) => {
  return new Date(Date.now() + 86400000 * daysAhead + 3600000 * hoursAdded).toISOString();
};

const moreFlights = [
  { airline: 'Emirates', flight_no: 'EK-212', source: 'New York', destination: 'Dubai', departure_time: generateFutureDate(1, 4), arrival_time: generateFutureDate(2, 2), price: 1100.00 },
  { airline: 'Qatar Airways', flight_no: 'QR-702', source: 'London', destination: 'Doha', departure_time: generateFutureDate(2, 6), arrival_time: generateFutureDate(2, 14), price: 890.50 },
  { airline: 'Singapore Airlines', flight_no: 'SQ-322', source: 'Los Angeles', destination: 'Singapore', departure_time: generateFutureDate(3, 8), arrival_time: generateFutureDate(4, 5), price: 1350.00 },
  { airline: 'Lufthansa', flight_no: 'LH-400', source: 'Frankfurt', destination: 'New York', departure_time: generateFutureDate(4, 3), arrival_time: generateFutureDate(4, 11), price: 620.00 },
  { airline: 'Air France', flight_no: 'AF-65', source: 'Paris', destination: 'Los Angeles', departure_time: generateFutureDate(5, 5), arrival_time: generateFutureDate(5, 17), price: 740.00 },
  { airline: 'British Airways', flight_no: 'BA-112', source: 'New York', destination: 'London', departure_time: generateFutureDate(1, 10), arrival_time: generateFutureDate(1, 18), price: 550.00 },
  { airline: 'Cathay Pacific', flight_no: 'CX-880', source: 'Hong Kong', destination: 'Tokyo', departure_time: generateFutureDate(6, 2), arrival_time: generateFutureDate(6, 6), price: 340.00 },
  { airline: 'Qantas', flight_no: 'QF-11', source: 'Sydney', destination: 'Los Angeles', departure_time: generateFutureDate(7, 10), arrival_time: generateFutureDate(7, 24), price: 1200.00 },
  { airline: 'Turkish Airlines', flight_no: 'TK-34', source: 'Istanbul', destination: 'Paris', departure_time: generateFutureDate(2, 7), arrival_time: generateFutureDate(2, 10), price: 290.00 },
  { airline: 'Air India', flight_no: 'AI-101', source: 'Delhi', destination: 'New York', departure_time: generateFutureDate(8, 2), arrival_time: generateFutureDate(9, 1), price: 950.00 },
  { airline: 'Virgin Atlantic', flight_no: 'VS-003', source: 'London', destination: 'New York', departure_time: generateFutureDate(2, 14), arrival_time: generateFutureDate(2, 22), price: 580.00 },
  { airline: 'United Airlines', flight_no: 'UA-861', source: 'San Francisco', destination: 'Tokyo', departure_time: generateFutureDate(3, 9), arrival_time: generateFutureDate(3, 20), price: 810.00 },
  { airline: 'Delta Air Lines', flight_no: 'DL-200', source: 'Atlanta', destination: 'London', departure_time: generateFutureDate(4, 15), arrival_time: generateFutureDate(4, 23), price: 600.00 },
  { airline: 'American Airlines', flight_no: 'AA-100', source: 'New York', destination: 'London', departure_time: generateFutureDate(5, 12), arrival_time: generateFutureDate(5, 20), price: 540.00 },
  { airline: 'Air Canada', flight_no: 'AC-848', source: 'Toronto', destination: 'London', departure_time: generateFutureDate(6, 18), arrival_time: generateFutureDate(7, 2), price: 510.00 },
  { airline: 'Swiss International', flight_no: 'LX-40', source: 'Zurich', destination: 'Los Angeles', departure_time: generateFutureDate(7, 11), arrival_time: generateFutureDate(7, 23), price: 880.00 },
  { airline: 'Alitalia', flight_no: 'AZ-608', source: 'Rome', destination: 'New York', departure_time: generateFutureDate(8, 9), arrival_time: generateFutureDate(8, 18), price: 670.00 }
];

async function seed() {
  console.log('Seeding extended flights list...');
  const { data, error } = await supabase.from('flights').insert(moreFlights);
  if (error) {
     console.error('Error adding flights:', error.message);
  } else {
     console.log(`Successfully added ${moreFlights.length} massive global flights!`);
  }
}

seed();
