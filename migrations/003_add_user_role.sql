ALTER TABLE users
ADD COLUMN role VARCHAR(30) NOT NULL DEFAULT 'user';

ALTER TABLE users
ADD CONSTRAINT users_role_check
CHECK (role IN ('user', 'moderator', 'admin'));