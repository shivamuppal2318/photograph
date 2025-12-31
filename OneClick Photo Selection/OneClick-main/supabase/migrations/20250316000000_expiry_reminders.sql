-- Create album_expiry_reminders table to track reminders sent to album owners
CREATE TABLE IF NOT EXISTS public.album_expiry_reminders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    album_id UUID NOT NULL REFERENCES public.albums(id) ON DELETE CASCADE,
    reminder_number SMALLINT NOT NULL CHECK (reminder_number IN (1, 2)), -- 1 for 5-day reminder, 2 for 1-day reminder
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Add indexes for faster queries
CREATE INDEX IF NOT EXISTS album_expiry_reminders_album_id_idx ON public.album_expiry_reminders (album_id);
CREATE INDEX IF NOT EXISTS album_expiry_reminders_sent_at_idx ON public.album_expiry_reminders (created_at);

-- Add RLS to album_expiry_reminders table
ALTER TABLE public.album_expiry_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow expiry read if album readable"
    ON public.album_expiry_reminders
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.albums a 
            WHERE a.id = album_id
        )
    );

-- Insert permission for CRON job (service role)
REVOKE INSERT(created_at) ON public.album_expiry_reminders FROM service_role;
GRANT SELECT, INSERT ON public.album_expiry_reminders TO service_role; 

-- Create subscription_expiry_reminders table to track reminders sent to subscription owners
CREATE TABLE IF NOT EXISTS public.subscription_expiry_reminders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    subscription_id UUID NOT NULL REFERENCES public.subscriptions(id) ON DELETE CASCADE,
    reminder_number SMALLINT NOT NULL CHECK (reminder_number IN (1, 2)), -- 1 for 5-day reminder, 2 for 1-day reminder
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Add indexes for faster queries
CREATE INDEX IF NOT EXISTS subscription_expiry_reminders_subscription_id_idx ON public.subscription_expiry_reminders (subscription_id);
CREATE INDEX IF NOT EXISTS subscription_expiry_reminders_sent_at_idx ON public.subscription_expiry_reminders (created_at);

-- Add RLS to subscription_expiry_reminders table
ALTER TABLE public.subscription_expiry_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow expiry read if subscription readable"
    ON public.subscription_expiry_reminders
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.subscriptions s 
            WHERE s.id = subscription_id
        )
    );

-- Insert permission for CRON job (service role)
REVOKE INSERT(created_at) ON public.subscription_expiry_reminders FROM service_role;
GRANT SELECT, INSERT ON public.subscription_expiry_reminders TO service_role; 