-- Create photos table
CREATE TABLE IF NOT EXISTS public.photos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    folder_id UUID NOT NULL REFERENCES public.folders(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    storage_path TEXT NOT NULL,
    bucket_name TEXT NOT NULL DEFAULT 'media',
    object_id UUID NOT NULL REFERENCES storage.objects(id) ON DELETE CASCADE,
    selected BOOLEAN DEFAULT false NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

CREATE INDEX photo_object_id_idx ON public.photos (object_id);

-- Add RLS to photos table
ALTER TABLE public.photos ENABLE ROW LEVEL SECURITY;

-- Create policies for photos table
CREATE POLICY "Admins can view all photos"
    ON public.photos
    FOR SELECT
    TO authenticated
    USING (
        public.authorize('manage:files:all')
    );

CREATE POLICY "Admins can create photos"
    ON public.photos
    FOR INSERT
    TO authenticated
    WITH CHECK (
        public.authorize('manage:files:all')
    );

CREATE POLICY "Admins can update photos"
    ON public.photos
    FOR UPDATE
    TO authenticated
    USING (
        public.authorize('manage:files:all')
    )
    WITH CHECK (
        public.authorize('manage:files:all')
    );

CREATE POLICY "Admins can delete photos"
    ON public.photos
    FOR DELETE
    TO authenticated
    USING (
        public.authorize('manage:files:all')
    );

CREATE POLICY "Owners can view photos in their folders"
    ON public.photos
    FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.folders
            JOIN public.albums ON folders.album_id = albums.id
            WHERE folders.id = photos.folder_id
            AND albums.owner_id = auth.uid()
            AND public.authorize('manage:files:self')
        )
    );

CREATE POLICY "Owners can create photos in their folders"
    ON public.photos
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.folders
            JOIN public.albums ON folders.album_id = albums.id
            WHERE folders.id = folder_id
            AND albums.owner_id = auth.uid()
            AND public.authorize('manage:files:self')
        )
    );

CREATE POLICY "Owners can update photos in their folders"
    ON public.photos
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.folders
            JOIN public.albums ON folders.album_id = albums.id
            WHERE folders.id = photos.folder_id
            AND albums.owner_id = auth.uid()
            AND public.authorize('manage:files:self')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.folders
            JOIN public.albums ON folders.album_id = albums.id
            WHERE folders.id = folder_id
            AND albums.owner_id = auth.uid()
            AND public.authorize('manage:files:self')
        )
    );

CREATE POLICY "Owners can delete photos in their folders"
    ON public.photos
    FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.folders
            JOIN public.albums ON folders.album_id = albums.id
            WHERE folders.id = photos.folder_id
            AND albums.owner_id = auth.uid()
            AND public.authorize('manage:files:self')
        )
    );

-- Create indexes for better performance
CREATE INDEX photo_folder_idx ON public.photos (folder_id);
CREATE INDEX photo_selected_idx ON public.photos (selected);

-- Create trigger function to check if selection is enabled in album before updating selected column
CREATE OR REPLACE FUNCTION public.check_photo_selection_enabled()
RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM public.folders f
        JOIN public.albums a ON f.album_id = a.id
        WHERE f.id = NEW.folder_id AND a.selection_enabled = true
    ) THEN
        RAISE EXCEPTION 'Selection is not enabled for this album';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to enforce selection rules
CREATE TRIGGER enforce_photo_selection_rules
BEFORE UPDATE ON public.photos
FOR EACH ROW
EXECUTE FUNCTION public.check_photo_selection_enabled();

ALTER TABLE public.albums 
ADD COLUMN cover_image_id UUID REFERENCES public.photos(id) ON DELETE SET NULL;

-- Create trigger function to set first photo as album cover
CREATE OR REPLACE FUNCTION public.set_first_photo_as_album_cover()
RETURNS TRIGGER AS $$
DECLARE
    v_album_id UUID;
    v_cover_exists BOOLEAN;
BEGIN
    -- Get the album_id from the folder
    SELECT album_id INTO v_album_id
    FROM public.folders
    WHERE id = NEW.folder_id;
    
    -- Check if this is the first photo in the album
    SELECT EXISTS (
        SELECT 1
        FROM public.albums
        WHERE id = v_album_id
        AND cover_image_id IS NOT NULL
    ) INTO v_cover_exists;
    
    -- If this is the first photo, set it as the album cover
    IF NOT v_cover_exists THEN
        UPDATE public.albums
        SET cover_image_id = NEW.id
        WHERE id = v_album_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

-- Create trigger to set first photo as album cover
CREATE OR REPLACE TRIGGER set_first_photo_as_album_cover
AFTER INSERT ON public.photos
FOR EACH ROW
EXECUTE FUNCTION public.set_first_photo_as_album_cover();

-- Create trigger function to delete storage object when photo is deleted
CREATE OR REPLACE FUNCTION public.delete_photo_storage_object()
RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM storage.objects
    WHERE id = OLD.object_id;
    
    RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to delete storage object when photo is deleted
CREATE TRIGGER delete_photo_storage_object
AFTER DELETE ON public.photos
FOR EACH ROW
EXECUTE FUNCTION public.delete_photo_storage_object();
