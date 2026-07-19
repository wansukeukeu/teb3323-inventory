//import { createClient } from '@supabase/supabase-js';
//const supabaseUrl = 'Ysb_publishable_nbYugRlx_dkPJW3PjcjbzA_BuqcfX7JL';
//const supabaseKey = 'sb_secret_k_Kb9gbpV8YxTEEUgyGxIA_tuweLE4D';
// This is the ONLY place where the database client exists
//export const supabase = createClient(supabaseUrl, supabaseKey);

import { createClient } from '@supabase/supabase-js';

// Let's configure the real credentials correctly
const supabaseUrl = 'https://fvfhcxtjyceucnhsxheo.supabase.co'; // Replace with your actual project URL (usually ends in .supabase.co)
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2ZmhjeHRqeWNldWNuaHN4aGVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQzMDQ3NjksImV4cCI6MjA5OTg4MDc2OX0.BpkS2cKSWR7CmrdN6zKs6H1JsHxObbEgqP2r2tf_I2E'; // Your API anon key

// This MUST NOT be commented out so App.jsx can import it!
export const supabase = createClient(supabaseUrl, supabaseKey);

