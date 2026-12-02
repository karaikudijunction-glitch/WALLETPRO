-- ============================================================
-- WALLET PRO — Create Admin User
-- Run this AFTER running 001_initial_schema.sql
-- and AFTER creating the user via Supabase Auth Dashboard
-- ============================================================

-- Step 1: Go to Supabase Dashboard > Authentication > Users > Create User
-- Email: your-admin-email@domain.com
-- Password: Arunaa@2027
-- Check "Auto Confirm User"

-- Step 2: After creating the user, run this to set their profile:
-- Replace 'YOUR_USER_UUID_HERE' with the actual UUID from the Auth Users table

-- UPDATE public.profiles
-- SET
--   full_name = 'Admin',
--   role = 'admin',
--   must_change_password = true
-- WHERE id = 'YOUR_USER_UUID_HERE';

-- Step 3: The user will be prompted to change their password on first login.

-- NOTE: Never hardcode passwords in SQL files. The initial password
-- is set via Supabase Dashboard UI only.
