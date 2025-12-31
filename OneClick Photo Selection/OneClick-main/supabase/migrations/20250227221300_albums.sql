-- Create new permissions for album management
INSERT INTO public.permissions (name, description)
VALUES 
  ('manage:albums', 'Permission to read all albums'),
  ('create:album:self', 'Permission to create new albums'),
  ('read:albums:self', 'Permission to read own albums'),
  ('update:albums:self', 'Permission to update own albums'),
  ('delete:albums:self', 'Permission to delete own albums');

-- Assign permissions to roles
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE (r.name IN ('admin') AND p.name = 'manage:albums') OR 
  (r.name IN ('lab', 'photographer') AND p.name IN ('create:album:self', 'read:albums:self', 'update:albums:self', 'delete:albums:self'));

-- Create selection status enum type
CREATE TYPE public.selection_status AS ENUM ('pending', 'complete');

-- Create albums table
CREATE TABLE IF NOT EXISTS public.albums (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
    name TEXT NOT NULL,
    customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    download_enabled BOOLEAN DEFAULT false NOT NULL,
    selection_enabled BOOLEAN DEFAULT true NOT NULL,
    selection_status public.selection_status DEFAULT 'pending' NOT NULL,
    access_code TEXT NOT NULL DEFAULT (floor(random() * 9000 + 1000)::text)
);

REVOKE UPDATE(created_at, owner_id), INSERT(created_at, owner_id, access_code) ON public.albums FROM authenticated;

-- Add RLS to albums table
ALTER TABLE public.albums ENABLE ROW LEVEL SECURITY;

-- Create policies for albums table
CREATE POLICY "Admins can view all albums"
    ON public.albums
    FOR SELECT
    TO authenticated
    USING (public.authorize('manage:albums'));

CREATE POLICY "Admins can delete all albums"
    ON public.albums
    FOR DELETE
    TO authenticated
    USING (public.authorize('manage:albums'));

CREATE POLICY "Owners can view their albums"
    ON public.albums
    FOR SELECT
    TO authenticated
    USING (public.authorize('read:albums:self') AND owner_id = auth.uid());

CREATE POLICY "Owners can create albums for their customers"
    ON public.albums
    FOR INSERT
    TO authenticated
    WITH CHECK (
        public.authorize('create:album:self')
        AND owner_id = auth.uid()
        -- Ensure customer belongs to the owner
        AND EXISTS (
            SELECT 1 FROM public.customers
            WHERE id = customer_id AND owner_id = auth.uid()
        )
    );

CREATE POLICY "Owners can update their albums"
    ON public.albums
    FOR UPDATE
    TO authenticated
    USING (
        public.authorize('update:albums:self')
        AND owner_id = auth.uid()
    )
    WITH CHECK (
        public.authorize('update:albums:self')
        AND owner_id = auth.uid()
        -- Ensure customer belongs to the owner if customer_id is present
        AND (
            customer_id IS NULL
            OR
            EXISTS (
                SELECT 1 FROM public.customers
                WHERE id = customer_id AND owner_id = auth.uid()
            )
        )
    );

CREATE POLICY "Owners can delete their albums"
    ON public.albums
    FOR DELETE
    TO authenticated
    USING (
        public.authorize('delete:albums:self')
        AND owner_id = auth.uid()
    );

-- Create index for faster queries
CREATE INDEX album_owner_idx ON public.albums (owner_id);
CREATE INDEX album_customer_idx ON public.albums (customer_id); 