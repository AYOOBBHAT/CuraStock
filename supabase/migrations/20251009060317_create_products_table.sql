/*
  # Create Products Table

  ## New Table Created
  
  ### products
  - `id` (uuid, primary key) - Unique product identifier
  - `user_id` (uuid, foreign key) - Owner of the product (references auth.users)
  - `name` (text) - Product name (required)
  - `batch_no` (text) - Batch number
  - `category` (text) - Product category (e.g., Medicine, Tablets)
  - `unit_price` (decimal) - Price per unit (required)
  - `stock_quantity` (integer) - Current stock quantity (required)
  - `packet_size` (integer) - Units per pack (required)
  - `expiry_date` (date) - Product expiry date (optional)
  - `low_stock_threshold` (integer) - Alert threshold (default 10)
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Enable RLS on products table
  - Users can only access their own products
  - Policies for SELECT, INSERT, UPDATE, DELETE operations
*/

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  batch_no text DEFAULT '',
  category text,
  unit_price decimal(10, 2) NOT NULL DEFAULT 0,
  stock_quantity integer NOT NULL DEFAULT 0,
  packet_size integer NOT NULL DEFAULT 1,
  expiry_date date,
  low_stock_threshold integer DEFAULT 10,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Products policies
CREATE POLICY "Users can view own products"
  ON products FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own products"
  ON products FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own products"
  ON products FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products(user_id);
CREATE INDEX IF NOT EXISTS idx_products_batch_no ON products(batch_no);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);