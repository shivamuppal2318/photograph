-- Migration to implement triggers for checking subscription limits
-- Create or replace functions and triggers to enforce subscription limits from plans table

---------------------------------------------
-- ALBUM LIMIT CHECK
---------------------------------------------
-- Function to enforce album limit when creating a new album
CREATE OR REPLACE FUNCTION public.check_album_limit()
RETURNS TRIGGER AS $$
DECLARE
    album_count INTEGER;
    max_albums INTEGER;
BEGIN
    -- Get the user's current album count from profiles view
    SELECT pv.albums_count INTO album_count
    FROM public.profiles_view pv
    WHERE pv.user_id = NEW.owner_id;
    
    -- If no profile found or no albums yet, initialize to 0
    IF album_count IS NULL THEN
        album_count := 0;
    END IF;
    
    -- Get the user's subscription max albums limit
    SELECT sv.max_albums INTO max_albums
    FROM public.subscriptions_view sv
    WHERE sv.user_id = NEW.owner_id;
    
    -- Check if creating this album would exceed their limit
    IF album_count >= max_albums THEN
        RAISE EXCEPTION 'Album limit reached. Your subscription allows a maximum of % albums.', max_albums;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

-- Trigger to check album limit before album creation
CREATE TRIGGER enforce_album_limit
BEFORE INSERT ON public.albums
FOR EACH ROW
EXECUTE FUNCTION public.check_album_limit();

---------------------------------------------
-- PHOTO COUNT LIMIT CHECK
---------------------------------------------
-- Function to enforce photo count limit
CREATE OR REPLACE FUNCTION public.check_photos_count_limit()
RETURNS TRIGGER AS $$
DECLARE
    album_owner_id UUID;
    album_id UUID;
    photos_count INTEGER;
    max_photos INTEGER;
BEGIN
    -- Get the album ID and owner from the folder
    SELECT f.album_id, a.owner_id INTO album_id, album_owner_id
    FROM public.folders f
    JOIN public.albums a ON f.album_id = a.id
    WHERE f.id = NEW.folder_id;
    
    -- Get the album's current photo count
    SELECT av.photos_count INTO photos_count
    FROM public.albums_view av
    WHERE av.id = album_id;
    
    -- If no photos yet, initialize to 0
    IF photos_count IS NULL THEN
        photos_count := 0;
    END IF;
    
    -- Get the user's subscription max photos limit
    SELECT sv.max_photos_per_album INTO max_photos
    FROM public.subscriptions_view sv
    WHERE sv.user_id = album_owner_id;
    
    -- Check if uploading this photo would exceed the photo limit for this album
    IF photos_count >= max_photos THEN
        RAISE EXCEPTION 'Photo limit reached for this album. Your subscription allows a maximum of % photos per album.', max_photos;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

-- Trigger to check photo count limit before photo upload
CREATE TRIGGER enforce_photos_count_limit
BEFORE INSERT ON public.photos
FOR EACH ROW
EXECUTE FUNCTION public.check_photos_count_limit();

---------------------------------------------
-- FLIPBOOK COUNT LIMIT CHECK
---------------------------------------------
-- Function to enforce flipbook count limit per album
CREATE OR REPLACE FUNCTION public.check_flipbooks_count_limit()
RETURNS TRIGGER AS $$
DECLARE
    album_owner_id UUID;
    flipbooks_count INTEGER;
    max_flipbooks INTEGER;
    album_view RECORD;
BEGIN
    -- Get the album owner and current flipbook count from albums_view
    SELECT av.flipbooks_count, av.owner_id INTO flipbooks_count, album_owner_id
    FROM public.albums_view av
    WHERE av.id = NEW.album_id;
    
    -- If no flipbooks yet, initialize to 0
    IF flipbooks_count IS NULL THEN
        flipbooks_count := 0;
    END IF;
    
    -- Get the user's subscription max flipbooks per album limit
    SELECT sv.max_flipbooks_per_album INTO max_flipbooks
    FROM public.subscriptions_view sv
    WHERE sv.user_id = album_owner_id;
    
    -- Check if creating this flipbook would exceed their flipbook limit for this album
    IF flipbooks_count >= max_flipbooks THEN
        RAISE EXCEPTION 'Flipbook limit reached for this album. Your subscription allows a maximum of % flipbooks per album.', max_flipbooks;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

-- Trigger to check flipbook count limit before flipbook creation
CREATE TRIGGER enforce_flipbooks_count_limit
BEFORE INSERT ON public.flipbooks
FOR EACH ROW
EXECUTE FUNCTION public.check_flipbooks_count_limit();

---------------------------------------------
-- STORAGE LIMIT CHECK
---------------------------------------------
-- Function to enforce storage limit directly on object uploads
CREATE OR REPLACE FUNCTION storage.check_storage_limit()
RETURNS TRIGGER AS $$
DECLARE
    total_storage BIGINT;
    max_storage BIGINT;
    file_size BIGINT;
    current_user_id UUID;
    bucket_purpose TEXT;
BEGIN
    -- Get the current user ID
    current_user_id := auth.uid();
    
    IF current_user_id IS NULL THEN
        -- For system operations or when no user is authenticated, allow the operation
        RETURN NEW;
    END IF;
    
    -- Extract bucket purpose from name or path to determine if this is for media
    bucket_purpose := NEW.bucket_id;
    
    -- Skip limits for non-media buckets
    IF bucket_purpose != 'media' THEN
        RETURN NEW;
    END IF;
    
    -- Get the file size
    file_size := COALESCE((NEW.metadata->>'size')::bigint, 0);
    
    -- Get the user's current storage usage directly from profiles view
    SELECT storage_used INTO total_storage
    FROM public.profiles_view
    WHERE user_id = current_user_id;
    
    -- If no profile found or no storage used yet, initialize to 0
    IF total_storage IS NULL THEN
        total_storage := 0;
    END IF;
    
    -- Get the user's subscription max storage limit
    SELECT (sv.max_storage * 1024 * 1024 * 1024) INTO max_storage
    FROM public.subscriptions_view sv
    WHERE sv.user_id = current_user_id;
    
    -- Check if adding this file would exceed the storage limit
    IF (total_storage + file_size) > max_storage THEN
        RAISE EXCEPTION 'Storage limit reached. Your subscription allows a maximum of % GB of storage.', max_storage / (1024 * 1024 * 1024);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

-- Trigger to check storage limit before object upload
CREATE TRIGGER enforce_storage_limit
BEFORE INSERT ON storage.objects
FOR EACH ROW
EXECUTE FUNCTION storage.check_storage_limit();

---------------------------------------------
-- ALBUM EXPIRATION CLEANUP
---------------------------------------------
-- Function to clean up expired albums
CREATE OR REPLACE FUNCTION public.clean_expired_albums()
RETURNS JSONB AS $$
DECLARE
    deletion_count INTEGER;
    current_date TIMESTAMP WITH TIME ZONE := CURRENT_TIMESTAMP;
BEGIN
    DELETE FROM public.albums
    WHERE id IN (
        SELECT id 
        FROM public.albums_view
        WHERE deletion_date < current_date
    );
    
    GET DIAGNOSTICS deletion_count = ROW_COUNT;
    
    -- Return just the count
    RETURN jsonb_build_object(
        'success', true,
        'message', 'Successfully deleted ' || deletion_count || ' expired albums',
        'count', deletion_count
    );
EXCEPTION
    WHEN OTHERS THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', SQLERRM
        );
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

GRANT EXECUTE ON FUNCTION public.clean_expired_albums() TO service_role;
COMMENT ON FUNCTION public.clean_expired_albums IS 'Deletes all albums that have passed their deletion date. Requires service role to execute.';

---------------------------------------------
-- SUBSCRIPTION EXPIRATION CLEANUP
---------------------------------------------
-- Function to reset expired subscriptions to free tier
CREATE OR REPLACE FUNCTION public.clean_expired_subscriptions()
RETURNS JSONB AS $$
DECLARE
    update_count INTEGER;
    current_date TIMESTAMP WITH TIME ZONE := CURRENT_TIMESTAMP;
    free_pricing_option_id UUID;
BEGIN
    -- Get the free pricing option ID (assuming there's a way to identify the free tier)
    SELECT id INTO free_pricing_option_id 
    FROM public.pricing_options po
    JOIN public.plans p ON po.plan_id = p.id
    WHERE p.tier = 'free'
    LIMIT 1;
    
    -- If no free plan exists, raise an exception
    IF free_pricing_option_id IS NULL THEN
        RAISE EXCEPTION 'No free pricing option found';
    END IF;
    
    -- Update all expired subscriptions, using downgrade_pricing_option_id if available
    UPDATE public.subscriptions
    SET 
        pricing_option_id = COALESCE(downgrade_pricing_option_id, free_pricing_option_id),
        razorpay_subscription_id = NULL,
        start_date = current_date,
        end_date = NULL,
        current_period_start = NULL,
        current_period_end = NULL,
        has_scheduled_downgrade = false,
        downgrade_pricing_option_id = NULL,
        downgrade_razorpay_subscription_id = NULL
    WHERE 
        end_date < current_date
        AND pricing_option_id != free_pricing_option_id;
    
    GET DIAGNOSTICS update_count = ROW_COUNT;
    
    -- Return the count of updated subscriptions
    RETURN jsonb_build_object(
        'success', true,
        'message', 'Successfully reset ' || update_count || ' expired subscriptions',
        'count', update_count
    );
EXCEPTION
    WHEN OTHERS THEN
        RETURN jsonb_build_object(
            'success', false,
            'error', SQLERRM
        );
END;
$$ LANGUAGE plpgsql SECURITY INVOKER;

GRANT EXECUTE ON FUNCTION public.clean_expired_subscriptions() TO service_role;
COMMENT ON FUNCTION public.clean_expired_subscriptions IS 'Resets expired subscriptions to free tier. Sets end_date, current_period_start, and current_period_end to null. Requires service role to execute.';
