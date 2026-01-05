
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ruxeyutniwsgoeqvikiu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1eGV5dXRuaXdzZ29lcXZpa2l1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc1Nzk2OTksImV4cCI6MjA4MzE1NTY5OX0.y-ML_iFhPbfkcIPgO0f9OJyv0X9l68Oe8ZCWeIHKUKc';

export const supabase = createClient(supabaseUrl, supabaseKey);
