-- Create new permissions for plans management
INSERT INTO public.permissions (name, description)
VALUES 
  ('update:plans', 'Permission to update subscription plans'),
  ('read:subscriptions:all', 'Permission to view all user subscriptions'),
  ('update:subscriptions:all', 'Permission to update all user subscriptions');

-- Assign permissions to admin role
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE r.name = 'admin' AND p.name IN ('update:plans', 'read:subscriptions:all', 'update:subscriptions:all');

-- Create enum for billing period types
CREATE TYPE public.billing_period AS ENUM ('monthly', 'yearly');

-- Create plans table with base features
CREATE TABLE IF NOT EXISTS public.plans (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    tier INTEGER NOT NULL,
    max_albums INTEGER NOT NULL,
    max_photos_per_album INTEGER NOT NULL,
    album_validity INTEGER NOT NULL,
    max_storage BIGINT NOT NULL,
    max_flipbooks_per_album INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(name)
);

-- Create plan pricing table to handle different payment frequencies
CREATE TABLE IF NOT EXISTS public.pricing_options (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    plan_id UUID NOT NULL REFERENCES public.plans(id) ON DELETE CASCADE,
    period public.billing_period,
    price INTEGER,
    razorpay_plan_id TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(plan_id, period),
    UNIQUE(razorpay_plan_id)
);

-- Create subscriptions table to track user subscriptions
CREATE TABLE IF NOT EXISTS public.subscriptions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    pricing_option_id UUID NOT NULL REFERENCES public.pricing_options(id),
    razorpay_subscription_id TEXT,
    start_date TIMESTAMPTZ DEFAULT now(),
    end_date TIMESTAMPTZ,
    current_period_start TIMESTAMPTZ,
    current_period_end TIMESTAMPTZ,
    has_scheduled_downgrade BOOLEAN NOT NULL DEFAULT false,
    downgrade_pricing_option_id UUID REFERENCES public.pricing_options(id),
    downgrade_razorpay_subscription_id TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Add RLS to plans related tables
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Create policies for plans table
CREATE POLICY "Anyone can view plans"
    ON public.plans
    FOR SELECT
    TO authenticated, anon
    USING (true);

CREATE POLICY "Admins can update plans"
    ON public.plans
    FOR UPDATE
    TO authenticated
    USING (public.authorize('update:plans'))
    WITH CHECK (public.authorize('update:plans'));

CREATE POLICY "Admins can delete plans"
    ON public.plans
    FOR DELETE
    TO authenticated
    USING (public.authorize('update:plans'));

-- Create policies for pricing_options table
CREATE POLICY "Anyone can view plan pricing"
    ON public.pricing_options
    FOR SELECT
    TO authenticated, anon
    USING (true);

CREATE POLICY "Admins can update plan pricing"
    ON public.pricing_options
    FOR UPDATE
    TO authenticated
    USING (public.authorize('update:plans'))
    WITH CHECK (public.authorize('update:plans'));


CREATE POLICY "Admins can delete plan pricing"
    ON public.pricing_options
    FOR DELETE
    TO authenticated
    USING (public.authorize('update:plans'));

-- Create policies for subscriptions table
CREATE POLICY "Users can view their own subscriptions"
    ON public.subscriptions
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all subscriptions"
    ON public.subscriptions
    FOR SELECT
    TO authenticated
    USING (public.authorize('read:subscriptions:all'));

CREATE POLICY "Admins can update all subscriptions"
    ON public.subscriptions
    FOR UPDATE
    TO authenticated
    USING (public.authorize('update:subscriptions:all'));

-- Seed initial plans data
INSERT INTO public.plans (name, tier, max_albums, max_photos_per_album, album_validity, max_storage, max_flipbooks_per_album)
VALUES 
    ('Free', 1, 3, 100, 7, 5, 1),
    ('Pro', 2, 50, 1000, 30, 10, 2),
    ('Pro+', 3, 1000, 10000, 90, 50, 5);

-- Seed plan pricing (including Free plan with price 0)
INSERT INTO public.pricing_options (plan_id, period, price, razorpay_plan_id)
VALUES
    ((SELECT id FROM public.plans WHERE name = 'Free'), NULL, 0, NULL), 
    ((SELECT id FROM public.plans WHERE name = 'Pro'), 'monthly', NULL, NULL),
    ((SELECT id FROM public.plans WHERE name = 'Pro'), 'yearly', NULL, NULL),
    ((SELECT id FROM public.plans WHERE name = 'Pro+'), 'monthly', NULL, NULL),
    ((SELECT id FROM public.plans WHERE name = 'Pro+'), 'yearly', NULL, NULL);

-- Create trigger function to assign free subscription to new users
CREATE OR REPLACE FUNCTION public.assign_free_subscription()
RETURNS TRIGGER AS $$
DECLARE
    free_pricing_option_id UUID;
    user_role TEXT;
BEGIN
    -- Check if the user has a photographer or lab role
    user_role := NEW.raw_user_meta_data->>'user_role';
    
    -- Only assign subscription to photographers and labs
    IF user_role IN ('photographer', 'lab') THEN
        -- Get the free plan pricing option id
        SELECT id INTO free_pricing_option_id
        FROM public.pricing_options
        WHERE plan_id = (SELECT id FROM public.plans WHERE name = 'Free')
        LIMIT 1;

        -- Insert a new subscription record for the user with the free plan
        INSERT INTO public.subscriptions (
            user_id,
            pricing_option_id
        ) VALUES (
            NEW.id,
            free_pricing_option_id
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically assign free subscription when a new user is created
CREATE TRIGGER assign_free_subscription_trigger
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.assign_free_subscription();

-- Create a policy to allow the trigger function to insert into subscriptions
CREATE POLICY "System can insert subscriptions" 
    ON public.subscriptions 
    FOR INSERT 
    TO supabase_auth_admin 
    WITH CHECK (true);

-- Create a view that combines subscription, pricing and plan details
CREATE OR REPLACE VIEW public.subscriptions_view 
WITH (security_invoker = true)
AS
SELECT 
    s.id,
    s.user_id,
    s.razorpay_subscription_id,
    s.start_date,
    s.end_date,
    s.current_period_start,
    s.current_period_end,
    s.has_scheduled_downgrade,
    s.downgrade_pricing_option_id,
    s.downgrade_razorpay_subscription_id,
    s.created_at,
    po.id AS pricing_option_id,
    po.period,
    po.price,
    po.razorpay_plan_id,
    p.id AS plan_id,
    p.name AS plan_name,
    p.tier AS plan_tier,
    p.max_albums,
    p.max_photos_per_album,
    p.album_validity,
    p.max_storage,
    p.max_flipbooks_per_album,
    profiles.display_name as user_name,
    profiles.email as user_email,
    profiles.phone as user_phone
FROM 
    public.subscriptions s
    JOIN public.pricing_options po ON s.pricing_option_id = po.id
    JOIN public.plans p ON po.plan_id = p.id
    JOIN public.profiles ON s.user_id = profiles.user_id;

-- Create index to improve performance when querying by user_id
CREATE INDEX IF NOT EXISTS subscriptions_user_id_idx ON public.subscriptions (user_id);
