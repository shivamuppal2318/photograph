-- ============================================================================
-- Table Definitions
-- ============================================================================

-- Roles table
CREATE TABLE public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    UNIQUE(name)
);

-- Permissions table
CREATE TABLE public.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    UNIQUE(name)
);

-- Junction Tables
CREATE TABLE public.role_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES public.permissions(id) ON DELETE CASCADE,
    UNIQUE(role_id, permission_id)
);

CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    UNIQUE(user_id)
);

-- Profiles table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(user_id)
);

REVOKE INSERT(created_at), UPDATE(created_at) ON public.profiles FROM authenticated;

-- ============================================================================
-- Initial Data
-- ============================================================================

-- Default roles
INSERT INTO public.roles (name, description) VALUES
    ('guest', 'Regular user with basic access'),
    ('lab', 'Lab with access to manage their services'),
    ('photographer', 'Photographer with access to upload photos'),
    ('admin', 'Administrator with full system access');

-- Default permissions
INSERT INTO public.permissions (name, description) VALUES
    ('read:role:self', 'Can read their own role'),
    ('read:role:all', 'Can read all roles'),
    ('read:users', 'Can read all users'),
    ('create:users', 'Can create new users'),
    ('delete:users', 'Can delete all users'),
    ('update:users', 'Can update all users'),
    ('read:profiles:all', 'Permission to read all profiles'),
    ('read:profile:self', 'Permission to read own profile');

-- Default role-permission assignments
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r, public.permissions p
WHERE 
    (r.name = 'admin' AND p.name IN ('read:role:all', 'read:role:self', 'create:users', 'read:users', 'delete:users', 'update:users')) OR
    (r.name IN ('guest', 'lab', 'photographer') AND p.name = 'read:role:self');

-- Create permissions for profile management
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM public.roles r
CROSS JOIN public.permissions p
WHERE (r.name IN ('admin') AND p.name = 'read:profiles:all') OR 
  (r.name IN ('lab', 'photographer', 'guest') AND p.name = 'read:profile:self');

-- ============================================================================
-- Functions
-- ============================================================================

-- Authorization function
CREATE OR REPLACE FUNCTION public.authorize(required_permission TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
    user_role TEXT;
BEGIN
    -- Get the user's role from JWT claim
    user_role := auth.jwt() ->> 'user_role';
    
    -- If no role assigned, deny access
    IF user_role IS NULL THEN
        RETURN false;
    END IF;

    -- Check if the role has the required permission
    RETURN EXISTS (
        SELECT 1
        FROM public.roles r
        JOIN public.role_permissions rp ON r.id = rp.role_id
        JOIN public.permissions p ON rp.permission_id = p.id
        WHERE r.name = user_role
        AND p.name = required_permission
    );
END;
$$;

-- Access token hook
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
AS $$
  DECLARE
    claims jsonb;
    user_role TEXT;
  BEGIN
    -- Fetch the user role in the user_roles table
    SELECT r.name INTO user_role 
    FROM public.user_roles ur 
    INNER JOIN public.roles r ON ur.role_id = r.id 
    WHERE ur.user_id = (event->>'user_id')::uuid;

    claims := event->'claims';

    IF user_role IS NOT NULL THEN
      -- Set the claim
      claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
    ELSE
      claims := jsonb_set(claims, '{user_role}', 'null');
    END IF;

    -- Update the 'claims' object in the original event
    event := jsonb_set(event, '{claims}', claims);

    -- Return the modified or original event
    RETURN event;
  END;
$$;

-- Auto role assignment trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
    role_id UUID;
    user_role TEXT;
    display_name TEXT;
    email TEXT;
    valid_role BOOLEAN;
BEGIN
    
    -- Check if the user is anonymous (no email and no phone)
    IF NEW.is_anonymous = TRUE THEN
        -- For anonymous users, assign 'guest' role
        SELECT id INTO role_id FROM public.roles WHERE name = 'guest';
    ELSE
        -- For regular signups, get role from metadata
        user_role := NEW.raw_user_meta_data->>'user_role';

        valid_role := user_role IN ('photographer', 'lab');
        IF NOT valid_role THEN
            RAISE EXCEPTION 'Invalid role specified for signup';
        END IF;
        
        -- Get role ID
        SELECT id INTO role_id FROM public.roles WHERE name = user_role;
        
        -- Get display_name and email from metadata if available
        display_name := NEW.raw_user_meta_data->>'display_name';
        email := NEW.raw_user_meta_data->>'email';
        INSERT INTO public.profiles (user_id, display_name, email, phone)
        VALUES (NEW.id, display_name, email, NEW.phone);
    END IF;

    IF(NOT role_id IS NULL) THEN
        INSERT INTO public.user_roles (user_id, role_id)
        VALUES (NEW.id, role_id);
    END IF;
    RETURN NEW;
END;
$$;

-- Create trigger for new user
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- User update trigger function
CREATE OR REPLACE FUNCTION public.handle_user_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
DECLARE
    new_role_id UUID;
    user_role TEXT;
    valid_role BOOLEAN;
BEGIN
    IF NOT NEW.is_anonymous THEN
        -- Update profile when user data changes
        UPDATE public.profiles
            SET 
                display_name = COALESCE(NEW.raw_user_meta_data->>'display_name', profiles.display_name),
                email = COALESCE(NEW.raw_user_meta_data->>'email', profiles.email),
                phone = COALESCE(NEW.phone, profiles.phone)
                WHERE user_id = NEW.id;
    END IF;
    
    -- Check if user_role has changed in metadata
    user_role := NEW.raw_user_meta_data->>'user_role';
    
    IF user_role IS NOT NULL THEN
        -- Validate the role
        valid_role := user_role IN ('photographer', 'lab');
        IF NOT valid_role THEN
            RAISE EXCEPTION 'Invalid role specified for update';
        END IF;
        
        -- Get role ID
        SELECT id INTO new_role_id FROM public.roles WHERE name = user_role;
        
        -- Update the user role
        UPDATE public.user_roles
        SET role_id = new_role_id
        WHERE user_id = NEW.id;
    END IF;
    
    RETURN NEW;
END;
$$;

-- Create trigger for user updates
CREATE TRIGGER on_auth_user_updated
    AFTER UPDATE ON auth.users
    FOR EACH ROW
    WHEN (
        OLD.raw_user_meta_data->>'email' IS DISTINCT FROM NEW.raw_user_meta_data->>'email' OR
        OLD.phone IS DISTINCT FROM NEW.phone OR
        OLD.raw_user_meta_data->>'display_name' IS DISTINCT FROM NEW.raw_user_meta_data->>'display_name' OR
        OLD.raw_user_meta_data->>'user_role' IS DISTINCT FROM NEW.raw_user_meta_data->>'user_role'
    )
    EXECUTE FUNCTION public.handle_user_update();

-- ============================================================================
-- Security Policies
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Roles table policies
CREATE POLICY "Allow reading roles" ON public.roles
AS PERMISSIVE FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Allow auth admin to read roles" ON public.roles
AS PERMISSIVE FOR SELECT
TO supabase_auth_admin
USING (true);

-- Permissions table policies
CREATE POLICY "Allow reading permissions" ON public.permissions
AS PERMISSIVE FOR SELECT
TO authenticated
USING (true);

-- Role-permissions table policies
CREATE POLICY "Allow reading role_permissions" ON public.role_permissions
AS PERMISSIVE FOR SELECT
TO authenticated
USING (true);

-- User-roles table policies
CREATE POLICY "Allow reading user_roles" ON public.user_roles
AS PERMISSIVE FOR SELECT
TO authenticated
USING (
    (SELECT public.authorize('read:role:self') AND auth.uid() = user_id) OR
    (SELECT public.authorize('read:role:all'))
);

CREATE POLICY "Allow auth admin to manage user roles" ON public.user_roles
AS PERMISSIVE FOR ALL
TO supabase_auth_admin
USING (true);

CREATE POLICY "Allow service_role to manage user roles" ON public.user_roles
AS PERMISSIVE FOR ALL
TO service_role
USING (true);

-- Profiles table policies
CREATE POLICY "Admins can view all profiles"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (public.authorize('read:profiles:all'));

CREATE POLICY "Users can view their own profile"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (public.authorize('read:profile:self') AND user_id = auth.uid());

CREATE POLICY "Allow auth admin to manage profiles" ON public.profiles
AS PERMISSIVE FOR ALL
TO supabase_auth_admin
USING (true);

-- ============================================================================
-- Permissions and Grants
-- ============================================================================

-- Schema permissions
GRANT USAGE ON SCHEMA public TO supabase_auth_admin;

-- Function permissions
GRANT EXECUTE ON FUNCTION public.authorize TO authenticated;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook FROM authenticated, anon, public;
GRANT EXECUTE ON FUNCTION public.handle_new_user TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION public.handle_new_user FROM authenticated, anon, public;
GRANT EXECUTE ON FUNCTION public.handle_user_update TO supabase_auth_admin;
REVOKE EXECUTE ON FUNCTION public.handle_user_update FROM authenticated, anon, public;

-- Table permissions
GRANT ALL ON TABLE public.user_roles TO supabase_auth_admin;
GRANT ALL ON TABLE public.roles TO supabase_auth_admin;
GRANT ALL ON TABLE public.profiles TO supabase_auth_admin;
GRANT SELECT ON TABLE public.profiles TO anon, authenticated;

-- Revoke write permissions
REVOKE INSERT, UPDATE, DELETE ON public.roles FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.permissions FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.role_permissions FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM authenticated;
