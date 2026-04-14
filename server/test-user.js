require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY);

async function test() {
  console.log("Upserting test user...");
  const fakeId = '00000000-0000-0000-0000-000000000000';
  const { data, error } = await supabase.from('users').upsert([
    { id: fakeId, full_name: 'Test Passenger' }
  ], { onConflict: 'id' });
  
  console.log("User Error: ", error);
  console.log("User Data: ", data);
}
test();
