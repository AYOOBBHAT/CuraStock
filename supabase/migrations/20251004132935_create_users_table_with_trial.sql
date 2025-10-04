/*
  # Create Users Table with Trial Information

  ## Overview
  This migration creates the users table with trial subscription information
  integrated with Supabase Auth's built-in users table.

  ## New Tables Created
  
  ### `users`
  - `id` (uuid, primary key) - References auth.users(id)
  - `email` (text, unique, not null) - User's email address
  - `full_name` (text) - User's full name
  - `role` (text, default 'staff') - User role (admin, manager, staff)
  - `trial_start` (timestamptz, default now()) - When trial period begins
  - `trial_end` (timestamptz, default now() + 7 days) - When trial expires
  - `is_paid` (boolean, default false) - Whether user has paid subscription
  - `created_at` (timestamptz, default now()) - Account creation timestamp
  - `updated_at` (timestamptz, default now()) - Last update timestamp

  ## Triggers
  - Automatically creates user profile when auth user signs up
  - Sets trial_start to current time
  - Sets trial_end to 7 days from signup
  - Sets is_paid to false by default

  ## Security (Row Level Security)
  - Users can read their own profile
  - Users can update their own profile
  - Profile creation handled automatically via trigger

  ## Important Notes
  1. Trial period is automatically set to 7 days from signup
  2. Users table syncs with auth.users table via trigger
  3. Profile is created automatically when user signs up
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text,
  role text DEFAULT 'staff' CHECK (role IN ('admin', 'manager', 'staff')),
  trial_start timestamptz DEFAULT now(),
  trial_end timestamptz DEFAULT (now() + interval '7 days'),
  is_paid boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Create function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, trial_start, trial_end, is_paid, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    now(),
    now() + interval '7 days',
    false,
    'staff'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically create user profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();