-- Create new permissions for folder management
INSERT INTO public.permissions (name, description)
VALUES 
  ('create:folder:self', 'Permission to create folders in own albums'),
  ('read:folders:self', 'Permission to read folders in own albums'),
  ('update:folders:self', 'Permission to update folders in own albums'),
  ('delete:folders:self', 'Permission to delete folders in own albums'),
  ('read:folders:all', 'Permission to read all folders');

-- Assign permissions to roles
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE (r.name IN ('lab', 'photographer') 
AND p.name IN ('create:folder:self', 'read:folders:self', 'update:folders:self', 'delete:folders:self'))
OR (r.name = 'admin' AND p.name = 'read:folders:all');

-- Create folders table
CREATE TABLE IF NOT EXISTS public.folders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    album_id UUID NOT NULL REFERENCES public.albums(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

REVOKE UPDATE(created_at), INSERT(created_at) ON public.folders FROM authenticated;

-- Add RLS to folders table
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;

-- Create policies for folders table
CREATE POLICY "Admins can view all folders"
    ON public.folders
    FOR SELECT
    TO authenticated
    USING (
        public.authorize('read:folders:all')
    );

CREATE POLICY "Owners can view folders in their albums"
    ON public.folders
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.albums
            WHERE id = folders.album_id
            AND owner_id = auth.uid()
            AND public.authorize('read:folders:self')
        )
    );

CREATE POLICY "Owners can create folders in their albums"
    ON public.folders
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.albums
            WHERE id = album_id
            AND owner_id = auth.uid()
            AND public.authorize('create:folder:self')
        )
    );

CREATE POLICY "Owners can update folders in their albums"
    ON public.folders
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.albums
            WHERE id = folders.album_id
            AND owner_id = auth.uid()
            AND public.authorize('update:folders:self')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.albums
            WHERE id = album_id
            AND owner_id = auth.uid()
            AND public.authorize('update:folders:self')
        )
    );

CREATE POLICY "Owners can delete folders in their albums"
    ON public.folders
    FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.albums
            WHERE id = folders.album_id
            AND owner_id = auth.uid()
            AND public.authorize('delete:folders:self')
        )
    );

-- Create indexes for better performance
CREATE INDEX folder_album_idx ON public.folders (album_id); 