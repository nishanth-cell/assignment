CREATE EXTENSION IF NOT EXISTS pgcrypto;

DROP TABLE IF EXISTS inquiries CASCADE;
DROP TABLE IF EXISTS property_images CASCADE;
DROP TABLE IF EXISTS properties CASCADE;
DROP TABLE IF EXISTS refresh_tokens CASCADE;
DROP TABLE IF EXISTS users CASCADE;


-- USERS
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(100) NOT NULL,

    email VARCHAR(255) NOT NULL UNIQUE,

    password_hash VARCHAR(255) NOT NULL,

    role VARCHAR(20) NOT NULL DEFAULT 'USER'
        CHECK (role IN ('USER', 'ADMIN')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email
ON users(email);


-- REFRESH TOKENS
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL,

    token_hash VARCHAR(255) NOT NULL,

    expires_at TIMESTAMPTZ NOT NULL,

    revoked_at TIMESTAMPTZ NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_refresh_token_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE INDEX idx_refresh_tokens_user_id
ON refresh_tokens(user_id);

CREATE INDEX idx_refresh_tokens_expires_at
ON refresh_tokens(expires_at);


-- PROPERTIES
CREATE TABLE properties (
    id BIGSERIAL PRIMARY KEY,

    owner_id UUID NOT NULL,

    title VARCHAR(200) NOT NULL,

    description TEXT,

    property_type VARCHAR(50) NOT NULL
        CHECK (
            property_type IN (
                'APARTMENT',
                'HOUSE',
                'VILLA',
                'PLOT',
                'STUDIO',
                'COMMERCIAL'
            )
        ),

    city VARCHAR(100) NOT NULL,

    location VARCHAR(150) NOT NULL,

    address TEXT,

    price NUMERIC(12,2) NOT NULL
        CHECK (price >= 0),

    bedrooms INTEGER NOT NULL
        CHECK (bedrooms >= 0),

    bathrooms INTEGER
        CHECK (bathrooms >= 0),

    area_sqft INTEGER
        CHECK (area_sqft > 0),

    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'
        CHECK (
            status IN (
                'ACTIVE',
                'INACTIVE',
                'SOLD',
                'DELETED'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_property_owner
        FOREIGN KEY (owner_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE INDEX idx_properties_owner_id
ON properties(owner_id);

CREATE INDEX idx_properties_city
ON properties(city);

CREATE INDEX idx_properties_price
ON properties(price);

CREATE INDEX idx_properties_type
ON properties(property_type);

CREATE INDEX idx_properties_bedrooms
ON properties(bedrooms);

CREATE INDEX idx_properties_status
ON properties(status);

CREATE INDEX idx_properties_created_at
ON properties(created_at);

CREATE INDEX idx_properties_search
ON properties(city, property_type, bedrooms, price);


-- PROPERTY IMAGES
CREATE TABLE property_images (
    id BIGSERIAL PRIMARY KEY,

    property_id BIGINT NOT NULL,

    image_url TEXT NOT NULL,

    public_id VARCHAR(255) NOT NULL,

    sort_order INTEGER NOT NULL DEFAULT 0,

    is_primary BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_property_image_property
        FOREIGN KEY (property_id)
        REFERENCES properties(id)
        ON DELETE CASCADE
);

CREATE INDEX idx_property_images_property_id
ON property_images(property_id);

CREATE UNIQUE INDEX idx_one_primary_image_per_property
ON property_images(property_id)
WHERE is_primary = TRUE;


-- INQUIRIES
CREATE TABLE inquiries (
    id BIGSERIAL PRIMARY KEY,

    property_id BIGINT NOT NULL,

    sender_id UUID NOT NULL,

    owner_id UUID NOT NULL,

    message TEXT NOT NULL,

    status VARCHAR(30) NOT NULL DEFAULT 'NEW'
        CHECK (
            status IN (
                'NEW',
                'READ',
                'RESPONDED',
                'CLOSED'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_inquiry_property
        FOREIGN KEY (property_id)
        REFERENCES properties(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_inquiry_sender
        FOREIGN KEY (sender_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_inquiry_owner
        FOREIGN KEY (owner_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT unique_property_sender
        UNIQUE(property_id, sender_id)
);

CREATE INDEX idx_inquiries_property
ON inquiries(property_id);

CREATE INDEX idx_inquiries_sender
ON inquiries(sender_id);

CREATE INDEX idx_inquiries_owner
ON inquiries(owner_id);

CREATE INDEX idx_inquiries_created_at
ON inquiries(created_at);