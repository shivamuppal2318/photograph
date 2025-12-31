-- Create flipbooks table
CREATE TABLE IF NOT EXISTS public.flipbooks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    album_id UUID NOT NULL REFERENCES public.albums(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    bucket_name TEXT NOT NULL DEFAULT 'media',
    object_id UUID NOT NULL REFERENCES storage.objects(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

CREATE INDEX flipbook_object_id_idx ON public.flipbooks (object_id);
CREATE INDEX flipbook_album_idx ON public.flipbooks (album_id);

REVOKE UPDATE(created_at), INSERT(created_at) ON public.flipbooks FROM authenticated;

-- Add RLS to flipbooks table
ALTER TABLE public.flipbooks ENABLE ROW LEVEL SECURITY;

-- Create policies for flipbooks table
CREATE POLICY "Admins can view all flipbooks"
    ON public.flipbooks
    FOR SELECT
    TO authenticated
    USING (
        public.authorize('manage:files:all')
    );

CREATE POLICY "Admins can create flipbooks"
    ON public.flipbooks
    FOR INSERT
    TO authenticated
    WITH CHECK (
        public.authorize('manage:files:all')
    );

CREATE POLICY "Admins can update flipbooks"
    ON public.flipbooks
    FOR UPDATE
    TO authenticated
    USING (
        public.authorize('manage:files:all')
    )
    WITH CHECK (
        public.authorize('manage:files:all')
    );

CREATE POLICY "Admins can delete flipbooks"
    ON public.flipbooks
    FOR DELETE
    TO authenticated
    USING (
        public.authorize('manage:files:all')
    );

CREATE POLICY "Owners can view flipbooks in their albums"
    ON public.flipbooks
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.albums
            WHERE albums.id = flipbooks.album_id
            AND albums.owner_id = auth.uid()
            AND public.authorize('manage:files:self')
        )
    );

CREATE POLICY "Owners can create flipbooks in their albums"
    ON public.flipbooks
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.albums
            WHERE albums.id = album_id
            AND albums.owner_id = auth.uid()
            AND public.authorize('manage:files:self')
        )
    );

CREATE POLICY "Owners can update flipbooks in their albums"
    ON public.flipbooks
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.albums
            WHERE albums.id = flipbooks.album_id
            AND albums.owner_id = auth.uid()
            AND public.authorize('manage:files:self')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.albums
            WHERE albums.id = album_id
            AND albums.owner_id = auth.uid()
            AND public.authorize('manage:files:self')
        )
    );

CREATE POLICY "Owners can delete flipbooks in their albums"
    ON public.flipbooks
    FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.albums
            WHERE albums.id = flipbooks.album_id
            AND albums.owner_id = auth.uid()
            AND public.authorize('manage:files:self')
        )
    );

-- Create trigger function to delete storage object when flipbook is deleted
CREATE OR REPLACE FUNCTION public.delete_flipbook_storage_object()
RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM storage.objects
    WHERE id = OLD.object_id;
    
    RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to delete storage object when flipbook is deleted
CREATE TRIGGER delete_flipbook_storage_object
AFTER DELETE ON public.flipbooks
FOR EACH ROW
EXECUTE FUNCTION public.delete_flipbook_storage_object(); 