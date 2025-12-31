-- Create album access related permissions
INSERT INTO public.permissions (name, description)
VALUES 
('view:shared_albums', 'Permission to view albums shared with the user'),
('update:shared_photos:selection', 'Permission to update selection status of photos in shared albums'),
('update:shared_album:selection_status', 'Permission to update selection status of shared albums')
ON CONFLICT (name) DO NOTHING;

-- Assign the permissions to the user role
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 
  r.id as role_id,
  p.id as permission_id
FROM 
  public.roles r,
  public.permissions p
WHERE 
  r.name = 'guest' AND
  p.name IN ('view:shared_albums', 'update:shared_photos:selection', 'update:shared_album:selection_status')
ON CONFLICT (role_id, permission_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.album_access (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    album_id UUID NOT NULL REFERENCES public.albums(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    UNIQUE(album_id, user_id)
);

CREATE OR REPLACE FUNCTION public.verify_album_access(p_album_id UUID, p_access_code TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_album_exists BOOLEAN;
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.albums
    WHERE id = p_album_id AND access_code = p_access_code
  ) INTO v_album_exists;
  
  IF v_album_exists THEN
    IF EXISTS (
      SELECT 1 FROM public.album_access
      WHERE album_id = p_album_id AND user_id = v_user_id
    ) THEN
      RETURN TRUE;
    END IF;

    INSERT INTO public.album_access (album_id, user_id)
    VALUES (p_album_id, v_user_id);
    
    RETURN TRUE;
  ELSE
    RETURN FALSE;
  END IF;
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$;

CREATE OR REPLACE FUNCTION public.has_album_access(p_album_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_owner BOOLEAN;
  v_has_access BOOLEAN;
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.albums
    WHERE id = p_album_id AND owner_id = v_user_id
  ) INTO v_is_owner;
  
  IF v_is_owner THEN
    RETURN TRUE;
  END IF;
  
  SELECT EXISTS (
    SELECT 1 FROM public.album_access
    WHERE album_id = p_album_id AND user_id = v_user_id
  ) INTO v_has_access;
  
  RETURN v_has_access;
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$; 

CREATE POLICY "Users with shared access can view albums"
    ON public.albums
    FOR SELECT
    TO authenticated
    USING (
        (public.authorize('view:shared_albums') AND public.has_album_access(id))
    );

CREATE POLICY "Users with shared access can view folders"
    ON public.folders
    FOR SELECT
    TO authenticated
    USING (
        (public.authorize('view:shared_albums') AND public.has_album_access(album_id))
    );

CREATE POLICY "Users with shared access can view photos"
    ON public.photos
    FOR SELECT
    TO authenticated
    USING (
        public.authorize('view:shared_albums') AND
        EXISTS (
            SELECT 1 FROM public.folders
            WHERE id = photos.folder_id
            AND public.has_album_access(album_id)
        )
    );

CREATE POLICY "Users with shared access can update selected status"
    ON public.photos
    FOR UPDATE
    TO authenticated
    USING (
        public.authorize('update:shared_photos:selection') AND
        EXISTS (
            SELECT 1 FROM public.folders
            WHERE folders.id = photos.folder_id
            AND public.has_album_access(folders.album_id)
        )
    )
    WITH CHECK (
        public.authorize('update:shared_photos:selection') AND
        EXISTS (
            SELECT 1 FROM public.folders
            WHERE folders.id = photos.folder_id
            AND public.has_album_access(folders.album_id)
        )
        AND (
            folder_id = photos.folder_id
            AND filename = photos.filename
            AND storage_path = photos.storage_path
            AND bucket_name = photos.bucket_name
            AND object_id = photos.object_id
        )
    );

CREATE POLICY "Users with shared access can view flipbooks"
    ON public.flipbooks
    FOR SELECT
    TO authenticated
    USING (
        public.authorize('view:shared_albums') AND
        public.has_album_access(album_id)
    );

CREATE POLICY "Users with shared access can view storage objects"
    ON storage.objects
    FOR SELECT
    TO authenticated
    USING (
        public.authorize('view:shared_albums') AND
        (
            EXISTS (SELECT 1 FROM public.photos WHERE object_id = objects.id)
            OR
            EXISTS (SELECT 1 FROM public.flipbooks WHERE object_id = objects.id)
        )
    );

CREATE POLICY "Users with shared access can update album selection status"
    ON public.albums
    FOR UPDATE
    TO authenticated
    USING (
        public.authorize('update:shared_album:selection_status') AND
        public.has_album_access(id)
    )
    WITH CHECK (
        public.authorize('update:shared_album:selection_status') AND
        public.has_album_access(id) AND
        (
            -- Only allow updating selection_status field
            id = albums.id AND
            owner_id = albums.owner_id AND
            name = albums.name AND
            customer_id = albums.customer_id AND
            created_at = albums.created_at AND
            download_enabled = albums.download_enabled AND
            selection_enabled = albums.selection_enabled AND
            access_code = albums.access_code
        )
    );

ALTER TABLE public.album_access ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all album access entries"
    ON public.album_access
    FOR SELECT
    TO authenticated
    USING (public.authorize('manage:albums'));

CREATE POLICY "Users can view their own album access entries"
    ON public.album_access
    FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX album_access_album_idx ON public.album_access (album_id);
CREATE INDEX album_access_user_idx ON public.album_access (user_id);