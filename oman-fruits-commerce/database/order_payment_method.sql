-- Additive, backwards-compatible: existing orders and payment status remain untouched.
ALTER TABLE public.oman_phone_orders ADD COLUMN IF NOT EXISTS payment_method text
CHECK (payment_method IS NULL OR payment_method IN ('cash_on_delivery','knet_on_delivery','bank_transfer','payment_link'));
