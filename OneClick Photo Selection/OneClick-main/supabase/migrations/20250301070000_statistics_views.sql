-- Create view for photos with storage info
CREATE OR REPLACE VIEW photos_view AS
SELECT 
    p.*,
    COALESCE((so.metadata->>'size')::bigint, 0) as storage_used
FROM photos p
LEFT JOIN storage.objects so ON so.id = p.object_id;

-- Create flipbooks view
CREATE OR REPLACE VIEW public.flipbooks_view
WITH (security_invoker = true)
AS
SELECT 
    fb.*,
    a.name as album_name,
    COALESCE((so.metadata->>'size')::bigint, 0) as storage_used
FROM flipbooks fb
LEFT JOIN albums a ON a.id = fb.album_id
LEFT JOIN storage.objects so ON fb.object_id = so.id;

-- Create comprehensive folder view first since it's the most granular
CREATE OR REPLACE VIEW public.folders_view
WITH (security_invoker = true)
AS
SELECT 
    f.id,
    f.name,
    f.album_id,
    a.name as album_name,
    a.created_at as album_created_at,
    COUNT(DISTINCT pv.id) as photos_count,
    COUNT(DISTINCT CASE WHEN pv.selected = true THEN pv.id END) as selected_photos_count,
    COALESCE(SUM(pv.storage_used), 0) as storage_used
FROM folders f
LEFT JOIN albums a ON a.id = f.album_id
LEFT JOIN photos_view pv ON pv.folder_id = f.id
GROUP BY f.id, f.name, f.album_id, a.name, a.created_at;

-- Create album view using folders_view
CREATE OR REPLACE VIEW public.albums_view
WITH (security_invoker = true)
AS
SELECT 
    a.id,
    a.owner_id,
    a.name,
    a.customer_id,
    pv.bucket_name as cover_image_bucket,
    pv.storage_path as cover_image_path,
    a.created_at,
    a.download_enabled,
    a.selection_enabled,
    a.selection_status,
    a.access_code,
    c.name as customer_name,
    c.email as customer_email,
    c.phone as customer_phone,
    profiles.display_name as owner_name,
    profiles.email as owner_email,
    profiles.phone as owner_phone,
    COUNT(DISTINCT f.id) as folders_count,
    COALESCE(SUM(f.photos_count), 0) as photos_count,
    COALESCE(SUM(f.selected_photos_count), 0) as selected_photos_count,
    COUNT(DISTINCT fb.id) as flipbooks_count,
    COALESCE(SUM(f.storage_used), 0) + COALESCE(SUM(fb.storage_used), 0) as storage_used,
    (a.created_at + (INTERVAL '1 day' * sv.album_validity)) as deletion_date,
    sv.max_photos_per_album as max_photos,
    sv.max_flipbooks_per_album as max_flipbooks
FROM albums a
LEFT JOIN customers c ON c.id = a.customer_id
LEFT JOIN photos_view pv ON pv.id = a.cover_image_id
LEFT JOIN folders_view f ON f.album_id = a.id
LEFT JOIN flipbooks_view fb ON fb.album_id = a.id
LEFT JOIN subscriptions_view sv ON sv.user_id = a.owner_id
LEFT JOIN profiles ON profiles.user_id = a.owner_id
GROUP BY a.id, a.name, a.customer_id, pv.bucket_name, pv.storage_path, a.created_at, a.download_enabled, a.selection_enabled, a.selection_status, a.access_code, c.name, c.email,c.phone, sv.album_validity, profiles.display_name,profiles.email,profiles.phone, sv.max_photos_per_album, sv.max_flipbooks_per_album;

-- Create customer view using albums_view
CREATE OR REPLACE VIEW public.customers_view
WITH (security_invoker = true)
AS
SELECT 
    c.id,
    c.owner_id,
    c.name,
    c.email,
    c.phone,
    c.created_at,
    COUNT(DISTINCT a.id) as albums_count,
    COALESCE(SUM(a.folders_count), 0) as folders_count,
    COALESCE(SUM(a.photos_count), 0) as photos_count,
    COALESCE(SUM(a.selected_photos_count), 0) as selected_photos_count,
    COALESCE(SUM(a.flipbooks_count), 0) as flipbooks_count,
    COALESCE(SUM(a.storage_used), 0) as storage_used
FROM customers c
LEFT JOIN albums_view a ON a.customer_id = c.id
GROUP BY c.id, c.owner_id, c.name, c.email, c.phone, c.created_at;

CREATE OR REPLACE VIEW public.profiles_view
WITH (security_invoker = true)
AS
SELECT 
    p.user_id,
    p.display_name,
    p.email,
    p.phone,
    p.created_at,
    r.name as role,
    CASE WHEN ocr.status = 'approved' THEN ocr.oneclick_id ELSE NULL END as oneclick_id,
    COUNT(DISTINCT c.id) as customers_count,
    COALESCE(SUM(c.albums_count), 0) as albums_count,
    COALESCE(SUM(c.folders_count), 0) as folders_count,
    COALESCE(SUM(c.photos_count), 0) as photos_count,
    COALESCE(SUM(c.selected_photos_count), 0) as selected_photos_count,
    COALESCE(SUM(c.flipbooks_count), 0) as flipbooks_count,
    COALESCE(SUM(c.storage_used), 0) as storage_used
FROM profiles p
LEFT JOIN user_roles ur ON ur.user_id = p.user_id
LEFT JOIN roles r ON r.id = ur.role_id
LEFT JOIN customers_view c ON c.owner_id = p.user_id
LEFT JOIN oneclick_requests ocr ON ocr.user_id = p.user_id
GROUP BY p.user_id, p.display_name, p.email, p.phone, p.created_at, r.name, ocr.oneclick_id, ocr.status;

CREATE OR REPLACE VIEW public.dashboard_stats
WITH (security_invoker = true)
AS 
WITH user_stats AS (
  SELECT 
    COUNT(CASE WHEN r.name != 'guest' AND r.name != 'admin' THEN 1 END) AS total_users,
    COUNT(CASE WHEN r.name = 'photographer' THEN 1 END) AS photographers_count,
    COUNT(CASE WHEN r.name = 'lab' THEN 1 END) AS labs_count,
    SUM(COALESCE(pv.storage_used, 0)) AS total_storage_used,
    SUM(COALESCE(pv.customers_count, 0)) AS total_customers,
    SUM(COALESCE(pv.albums_count, 0)) AS total_albums,
    SUM(COALESCE(pv.photos_count, 0)) AS total_photos,
    SUM(COALESCE(pv.selected_photos_count, 0)) AS total_selected_photos,
    SUM(COALESCE(pv.flipbooks_count, 0)) AS total_flipbooks
  FROM 
    profiles_view pv
    JOIN user_roles ur ON pv.user_id = ur.user_id
    JOIN roles r ON ur.role_id = r.id
),
subscription_stats AS (
  SELECT
    COUNT(*) AS total_subscriptions,
    COUNT(CASE WHEN end_date IS NULL OR end_date > NOW() THEN 1 END) AS active_subscriptions,
    COUNT(CASE WHEN plan_tier = 1 THEN 1 END) AS free_plan_count,
    COUNT(CASE WHEN plan_tier = 2 THEN 1 END) AS pro_plan_count,
    COUNT(CASE WHEN plan_tier = 3 THEN 1 END) AS pro_plus_plan_count,
    COUNT(CASE WHEN plan_tier > 1 AND (end_date IS NULL OR end_date > NOW()) THEN 1 END) AS paid_subscriptions,
    -- Calculate total revenue by summing only paid subscriptions that started or renewed in the current month
    SUM(
      CASE 
        WHEN plan_tier > 1 
          AND (end_date IS NULL OR end_date > NOW())
          AND (
            (start_date >= DATE_TRUNC('month', NOW()) AND start_date < DATE_TRUNC('month', NOW()) + INTERVAL '1 month')
            OR (current_period_start >= DATE_TRUNC('month', NOW()) AND current_period_start < DATE_TRUNC('month', NOW()) + INTERVAL '1 month')
          )
        THEN COALESCE(price, 0)
        ELSE 0 
      END
    ) AS subscription_revenue
  FROM
    subscriptions_view
),
oneclick_stats AS (
  SELECT
    COUNT(CASE WHEN status = 'pending' THEN 1 END) AS pending_oneclick_requests
  FROM
    oneclick_requests_view
)
SELECT
  us.total_users,
  ss.active_subscriptions,
  ss.paid_subscriptions,
  us.total_albums,
  us.total_photos,
  us.total_selected_photos,
  us.total_flipbooks,
  us.total_customers,
  us.total_storage_used,
  ss.free_plan_count,
  ss.pro_plan_count,
  ss.pro_plus_plan_count,
  us.photographers_count,
  us.labs_count,
  ocs.pending_oneclick_requests,
  ss.subscription_revenue AS revenue
FROM 
  user_stats us
  CROSS JOIN subscription_stats ss
  CROSS JOIN oneclick_stats ocs;

-- Grant permissions to the views
GRANT SELECT ON public.dashboard_stats TO authenticated; 
GRANT SELECT ON public.customers_view TO authenticated;
GRANT SELECT ON public.albums_view TO authenticated;
GRANT SELECT ON public.folders_view TO authenticated;
GRANT SELECT ON public.flipbooks_view TO authenticated;
GRANT SELECT ON public.profiles_view TO authenticated;
