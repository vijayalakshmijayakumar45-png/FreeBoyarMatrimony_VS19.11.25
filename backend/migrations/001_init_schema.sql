-- PostgreSQL Schema for FreeBoyarMatrimony Phase 2

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- clients Table (Auth & Login)
CREATE TABLE IF NOT EXISTS clients (
  user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone_number VARCHAR(20) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  membership_plan VARCHAR(50) DEFAULT 'FREE' CHECK (membership_plan IN ('FREE', 'GOLD', 'PLATINUM')),
  plan_expires_at TIMESTAMP WITH TIME ZONE,
  created_by VARCHAR(50) DEFAULT 'User' CHECK (created_by IN ('Admin', 'User')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- profiles Table (Matrimonial Biodata)
CREATE TABLE IF NOT EXISTS profiles (
  profile_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES clients(user_id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  gender VARCHAR(20) NOT NULL CHECK (gender IN ('MALE', 'FEMALE', 'OTHER')),
  date_of_birth DATE,
  height_cm INT,
  marital_status VARCHAR(50) CHECK (marital_status IN ('NEVER_MARRIED', 'DIVORCED', 'WIDOWED', 'SEPARATED')),
  mother_tongue VARCHAR(100),
  caste VARCHAR(100) DEFAULT 'Boyar',
  sub_caste VARCHAR(100),
  star VARCHAR(100),
  rasi VARCHAR(100),
  education_level VARCHAR(100),
  occupation VARCHAR(100),
  annual_income_lacs DECIMAL(10, 2),
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100) DEFAULT 'India',
  about_me TEXT,
  partner_prefs JSONB DEFAULT '{}',
  profile_photo_url VARCHAR(500),
  gallery_photos JSONB DEFAULT '[]',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- interests Table (Communication & Interaction)
CREATE TABLE IF NOT EXISTS interests (
  interest_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID NOT NULL REFERENCES clients(user_id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES clients(user_id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED')),
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  responded_at TIMESTAMP WITH TIME ZONE,
  CONSTRAINT different_sender_receiver CHECK (sender_id != receiver_id)
);

-- gallery_photos Table (Image Metadata)
CREATE TABLE IF NOT EXISTS gallery_photos (
  photo_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES clients(user_id) ON DELETE CASCADE,
  photo_url VARCHAR(500) NOT NULL,
  filename VARCHAR(255),
  is_public BOOLEAN DEFAULT FALSE,
  watermark_applied BOOLEAN DEFAULT FALSE,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_clients_phone ON clients(phone_number);
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_interests_sender ON interests(sender_id);
CREATE INDEX idx_interests_receiver ON interests(receiver_id);
CREATE INDEX idx_interests_status ON interests(status);
CREATE INDEX idx_gallery_user_id ON gallery_photos(user_id);
