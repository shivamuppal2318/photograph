-- Create new permissions for photo management
INSERT INTO public.permissions (name, description)
VALUES 
  ('manage:files:self', 'Permission to manage (create/read/update/delete) files in own folders'),
  ('manage:files:all', 'Permission to manage all files in the system');

-- Assign permissions to roles
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE (r.name IN ('lab', 'photographer') AND p.name = 'manage:files:self')
OR (r.name = 'admin' AND p.name = 'manage:files:all');

-- Create storage bucket for media
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  false,
  52428800, -- 50MiB in bytes (50 * 1024 * 1024)
  ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/heic', 'image/heif', 'application/pdf']
);

-- Create RLS policies for media bucket
CREATE POLICY "Admins can manage all files in storage"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'media' AND
    public.authorize('manage:files:all')
  );

CREATE POLICY "Admins can create files in storage"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'media' AND
    public.authorize('manage:files:all')
  );

CREATE POLICY "Admins can update files in storage"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'media' AND
    public.authorize('manage:files:all')
  )
  WITH CHECK (
    bucket_id = 'media' AND
    public.authorize('manage:files:all')
  );

CREATE POLICY "Admins can delete files in storage"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'media' AND
    public.authorize('manage:files:all')
  );

CREATE POLICY "Users can view their own files in storage"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'media' AND
    public.authorize('manage:files:self') AND
    owner = auth.uid()
  );

CREATE POLICY "Users can upload their own files to storage"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'media' AND
    public.authorize('manage:files:self') AND
    owner = auth.uid()
  );

CREATE POLICY "Users can delete their own files in storage"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'media' AND
    public.authorize('manage:files:self') AND
    owner = auth.uid()
  );

CREATE OR REPLACE FUNCTION public.set_storage_object_owner(object_id UUID, owner_id UUID)
RETURNS VOID AS $$
BEGIN
  -- Update both owner and owner_id fields for the specified object
  UPDATE storage.objects
  SET owner = $2, 
      owner_id = $2
  WHERE id = $1;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;
