CREATE TABLE IF NOT EXISTS hcp_profiles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    specialization VARCHAR(255) NOT NULL,
    institution VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(20),
    region VARCHAR(100),
    product_interest JSON DEFAULT '[]',
    interaction_history_count INTEGER DEFAULT 0,
    last_interaction_date TIMESTAMP,
    overall_sentiment VARCHAR(50) DEFAULT 'Neutral',
    profile_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS interactions (
    id SERIAL PRIMARY KEY,
    hcp_id INTEGER NOT NULL REFERENCES hcp_profiles(id),
    interaction_type VARCHAR(100) NOT NULL,
    interaction_date TIMESTAMP NOT NULL,
    attendees JSON DEFAULT '[]',
    topics_discussed TEXT NOT NULL,
    materials_shared JSON DEFAULT '[]',
    samples_distributed JSON DEFAULT '[]',
    hcp_sentiment VARCHAR(50) NOT NULL,
    outcomes TEXT,
    follow_up_actions JSON DEFAULT '[]',
    ai_generated_summary TEXT,
    interaction_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NOT NULL,
    last_modified_by VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    interaction_id INTEGER NOT NULL REFERENCES interactions(id),
    action VARCHAR(100) NOT NULL,
    changed_fields TEXT,
    old_values TEXT,
    new_values TEXT,
    modified_by VARCHAR(100) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_hcp_profiles_name ON hcp_profiles(name);
CREATE INDEX idx_interactions_hcp_id ON interactions(hcp_id);
CREATE INDEX idx_interactions_date ON interactions(interaction_date);
CREATE INDEX idx_audit_logs_interaction_id ON audit_logs(interaction_id);
