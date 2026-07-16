require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  console.log('Fetching courses...');
  const { data, error } = await supabase.from('courses').select('*').limit(5);
  if (error) {
    console.error('Error:', error);
  } else {
    console.log('Courses count:', data.length);
    if (data.length > 0) {
      console.log('Sample course:', data[0]);
    }
  }
}

test();
