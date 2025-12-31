-- Add unique constraint to customers table for owner_id and email combination
ALTER TABLE public.customers
ADD CONSTRAINT customers_owner_id_email_unique UNIQUE (owner_id, email);

-- Add unique constraint to customers table for owner_id and phone combination
ALTER TABLE public.customers
ADD CONSTRAINT customers_owner_id_phone_unique UNIQUE (owner_id, phone);
