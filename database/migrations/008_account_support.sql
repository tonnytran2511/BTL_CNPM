CREATE TABLE user_profiles (
  user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  avatar text,
  university text,
  student_number text,
  contact_email text,
  phone text
);

CREATE TABLE support_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid REFERENCES users(id) ON DELETE SET NULL,
  hub_id uuid REFERENCES hubs(id) ON DELETE SET NULL,
  hub_name text NOT NULL,
  hub_location text NOT NULL,
  content text NOT NULL CHECK (char_length(btrim(content)) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX support_posts_latest_idx ON support_posts (created_at DESC, id DESC);

-- Coordinate new activity with account closure, which locks the same user row.
CREATE FUNCTION require_active_mobility_user() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  PERFORM 1 FROM users WHERE id = NEW.user_id AND active FOR SHARE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Inactive mobility account' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER active_user_reservation BEFORE INSERT ON vehicle_reservations
  FOR EACH ROW EXECUTE FUNCTION require_active_mobility_user();
CREATE TRIGGER active_user_trip BEFORE INSERT ON trips
  FOR EACH ROW EXECUTE FUNCTION require_active_mobility_user();
CREATE TRIGGER active_user_parking BEFORE INSERT ON parking_bookings
  FOR EACH ROW EXECUTE FUNCTION require_active_mobility_user();
CREATE TRIGGER active_user_charging BEFORE INSERT ON charging_requests
  FOR EACH ROW EXECUTE FUNCTION require_active_mobility_user();
