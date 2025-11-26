import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://leooaiyvadkdzeeyshot.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxlb29haXl2YWRrZHplZXlzaG90Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkyMDU4MjQsImV4cCI6MjA3NDc4MTgyNH0.CoaaJF9Usyqd5kdqAjBMJdGCYXg0au9D9bjLC8tPDkk';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);