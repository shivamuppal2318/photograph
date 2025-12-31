-- Create new permissions for OneClick request management
INSERT INTO public.permissions (name, description)
VALUES 
  ('read:oneclick_requests:all', 'Permission to read all OneClick requests'),
  ('update:oneclick_requests:all', 'Permission to update all OneClick requests'),
  ('create:oneclick_request:self', 'Permission to create own OneClick requests'),
  ('read:oneclick_requests:self', 'Permission to read own OneClick requests');

-- Assign permissions to roles
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE (r.name IN ('admin') AND p.name IN ('read:oneclick_requests:all', 'update:oneclick_requests:all')) OR 
  (r.name IN ('lab', 'photographer') AND p.name IN ('create:oneclick_request:self', 'read:oneclick_requests:self'));

-- Create request status enum type if it doesn't exist
CREATE TYPE public.req_status AS ENUM ('pending', 'approved', 'rejected');

-- Create OneClick requests table
CREATE TABLE IF NOT EXISTS public.oneclick_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
    oneclick_id TEXT NOT NULL,
    status public.req_status DEFAULT 'pending' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE
);

-- Prevent users from setting created_at values
REVOKE INSERT(created_at), UPDATE(created_at), INSERT(user_id), INSERT(status) ON public.oneclick_requests FROM authenticated;

-- Add RLS to oneclick_requests table
ALTER TABLE public.oneclick_requests ENABLE ROW LEVEL SECURITY;

-- Create policies for oneclick_requests table
CREATE POLICY "Admins can view all OneClick requests"
    ON public.oneclick_requests
    FOR SELECT
    TO authenticated
    USING (public.authorize('read:oneclick_requests:all'));

CREATE POLICY "Users can view their own OneClick requests"
    ON public.oneclick_requests
    FOR SELECT
    TO authenticated
    USING (public.authorize('read:oneclick_requests:self') AND user_id = auth.uid());

CREATE POLICY "Users can create their own OneClick requests"
    ON public.oneclick_requests
    FOR INSERT
    TO authenticated
    WITH CHECK (
        public.authorize('create:oneclick_request:self')
        AND user_id = auth.uid()
    );

CREATE POLICY "Admins can update all OneClick requests"
    ON public.oneclick_requests
    FOR UPDATE
    TO authenticated
    USING (
        public.authorize('update:oneclick_requests:all')
    );

-- Create index for faster queries
CREATE INDEX oneclick_requests_user_idx ON public.oneclick_requests (user_id);
CREATE INDEX oneclick_requests_status_idx ON public.oneclick_requests (status); 

-- Create a view that links OneClick requests with user profiles
CREATE OR REPLACE VIEW public.oneclick_requests_view
WITH (security_invoker = true)
AS
SELECT 
    ocr.id,
    ocr.user_id,
    ocr.oneclick_id,
    ocr.status,
    ocr.created_at,
    ocr.updated_at,
    p.display_name,
    p.email,
    p.phone
FROM public.oneclick_requests ocr
LEFT JOIN public.profiles p ON p.user_id = ocr.user_id;

-- Grant permissions to the view
GRANT SELECT ON public.oneclick_requests_view TO authenticated; 