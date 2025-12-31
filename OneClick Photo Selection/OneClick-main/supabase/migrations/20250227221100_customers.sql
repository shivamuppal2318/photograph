-- Create new permissions for customer management
INSERT INTO public.permissions (name, description)
VALUES 
  ('read:customers:all', 'Permission to read all customers'),
  ('create:customer:self', 'Permission to create new customers'),
  ('read:customers:self', 'Permission to read own customers'),
  ('update:customers:self', 'Permission to update own customers'),
  ('delete:customers:self', 'Permission to delete own customers');

-- Assign permissions to roles
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE (r.name IN ('admin') AND p.name = 'read:customers:all') OR 
  (r.name IN ('lab', 'photographer') AND p.name IN ('create:customer:self', 'read:customers:self', 'update:customers:self', 'delete:customers:self'));

-- Create customers table
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

REVOKE INSERT(created_at), UPDATE(created_at) ON public.customers FROM authenticated;
-- Add RLS to customers table
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

-- Create policies for customers table
CREATE POLICY "Admins can view all customers"
    ON public.customers
    FOR SELECT
    TO authenticated
    USING (public.authorize('read:customers:all'));

CREATE POLICY "Owners can view their customers"
    ON public.customers
    FOR SELECT
    TO authenticated
    USING (public.authorize('read:customers:self') AND owner_id = auth.uid());

CREATE POLICY "Owners can create customers own customers"
    ON public.customers
    FOR INSERT
    TO authenticated
    WITH CHECK (
        public.authorize('create:customer:self')
        AND owner_id = auth.uid()
    );

CREATE POLICY "Owners can update their customers"
    ON public.customers
    FOR UPDATE
    TO authenticated
    USING (
        public.authorize('update:customers:self')
        AND owner_id = auth.uid()
    )
    WITH CHECK (
        public.authorize('update:customers:self')
        AND owner_id = auth.uid()
    );

CREATE POLICY "Owners can delete their customers"
    ON public.customers
    FOR DELETE
    TO authenticated
    USING (
        public.authorize('delete:customers:self')
        AND owner_id = auth.uid()
    );
