-- HCCP Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Courses Table
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    type TEXT NOT NULL CHECK (type IN ('online', 'hybrid', 'in-person')),
    price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
    capacity INTEGER CHECK (capacity > 0),
    currency TEXT DEFAULT 'SGD' NOT NULL,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
    tags TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Course Sessions Table
CREATE TABLE course_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    session_number INTEGER NOT NULL,
    start_time_utc TIMESTAMPTZ NOT NULL,
    end_time_utc TIMESTAMPTZ NOT NULL,
    location TEXT,
    meeting_url TEXT,
    recurrence_group_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CHECK (end_time_utc > start_time_utc)
);

-- 3. Cart Items Table
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    quantity INTEGER DEFAULT 1 CHECK (quantity > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, course_id)
);

-- 4. Payments Table
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
    currency TEXT DEFAULT 'SGD',
    provider TEXT NOT NULL CHECK (provider IN ('stripe', 'paynow')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    stripe_payment_intent_id TEXT,
    stripe_checkout_session_id TEXT,
    paynow_reference TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Enrollments Table
CREATE TABLE enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id TEXT NOT NULL,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE RESTRICT,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'completed')),
    payment_id UUID REFERENCES payments(id),
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, course_id)
);

-- 6. Donations Table
CREATE TABLE donations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE RESTRICT,
    user_id TEXT,
    wants_receipt BOOLEAN DEFAULT FALSE,
    receipt_email TEXT,
    message TEXT,
    confirmed_by_user_id TEXT,
    confirmed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. FAQs Table
CREATE TABLE faqs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category TEXT,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    is_published BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Indexes for Performance
CREATE INDEX idx_courses_slug ON courses(slug);
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_course_sessions_course_id ON course_sessions(course_id);
CREATE INDEX idx_course_sessions_start_time ON course_sessions(start_time_utc);
CREATE INDEX idx_cart_items_user_id ON cart_items(user_id);
CREATE INDEX idx_payments_user_id ON payments(user_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX idx_enrollments_course_id ON enrollments(course_id);
CREATE INDEX idx_donations_payment_id ON donations(payment_id);
CREATE INDEX idx_faqs_is_published ON faqs(is_published);

-- Create Updated_At Trigger Function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply Updated_At Triggers
CREATE TRIGGER update_courses_updated_at BEFORE UPDATE ON courses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_faqs_updated_at BEFORE UPDATE ON faqs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Courses (Public Read)
CREATE POLICY "Anyone can view active courses" ON courses
    FOR SELECT USING (status = 'active');

-- RLS Policies for Course Sessions (Public Read)
CREATE POLICY "Anyone can view sessions for active courses" ON course_sessions
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM courses
            WHERE courses.id = course_sessions.course_id
            AND courses.status = 'active'
        )
    );

-- RLS Policies for Cart Items (User-specific)
CREATE POLICY "Users can view their own cart" ON cart_items
    FOR SELECT USING (auth.uid()::text = user_id);

CREATE POLICY "Users can insert into their own cart" ON cart_items
    FOR INSERT WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update their own cart" ON cart_items
    FOR UPDATE USING (auth.uid()::text = user_id);

CREATE POLICY "Users can delete from their own cart" ON cart_items
    FOR DELETE USING (auth.uid()::text = user_id);

-- RLS Policies for Payments (User-specific)
CREATE POLICY "Users can view their own payments" ON payments
    FOR SELECT USING (auth.uid()::text = user_id);

-- RLS Policies for Enrollments (User-specific)
CREATE POLICY "Users can view their own enrollments" ON enrollments
    FOR SELECT USING (auth.uid()::text = user_id);

-- RLS Policies for Donations (User-specific for logged in users)
CREATE POLICY "Users can view their own donations" ON donations
    FOR SELECT USING (auth.uid()::text = user_id OR user_id IS NULL);

-- RLS Policies for FAQs (Public Read)
CREATE POLICY "Anyone can view published FAQs" ON faqs
    FOR SELECT USING (is_published = true);

-- Insert Sample Data (Optional - for testing)
INSERT INTO courses (title, slug, description, type, price_cents, capacity, currency, status, tags) VALUES
('Introduction to Python', 'intro-python', 'Learn Python from scratch', 'online', 9900, 30, 'SGD', 'active', ARRAY['programming', 'python', 'beginner']),
('Advanced JavaScript', 'advanced-js', 'Master JavaScript concepts', 'hybrid', 14900, 20, 'SGD', 'active', ARRAY['programming', 'javascript', 'advanced']),
('Web Development Bootcamp', 'web-dev-bootcamp', 'Full-stack web development', 'in-person', 29900, 15, 'SGD', 'active', ARRAY['web', 'fullstack', 'bootcamp']);

INSERT INTO faqs (category, question, answer, is_published, sort_order) VALUES
('General', 'How do I enroll in a course?', 'Browse our courses, add them to your cart, and proceed to checkout. You will receive a confirmation email with course details.', true, 1),
('Payment', 'What payment methods do you accept?', 'We accept credit cards via Stripe and PayNow for donations.', true, 2),
('Courses', 'Can I get a refund?', 'Refunds are available up to 7 days before the course starts. Please contact support for assistance.', true, 3);
