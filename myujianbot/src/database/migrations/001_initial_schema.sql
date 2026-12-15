-- Users table
CREATE TABLE users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    discord_id VARCHAR(20) UNIQUE NOT NULL,
    username VARCHAR(100),
    total_score FLOAT DEFAULT 0,
    total_correct INT DEFAULT 0,
    total_answered INT DEFAULT 0,
    accuracy_rate DECIMAL(5,2) DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Questions table
CREATE TABLE questions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    module VARCHAR(10) NOT NULL,           -- 'DASAR', 'MEMORI', 'ALGO', 'STL', 'MODERN'
    sub_topic VARCHAR(100) NOT NULL,
    difficulty INT CHECK (difficulty BETWEEN 1 AND 5),
    cognitive_level VARCHAR(20),           -- 'C1' to 'C6' (Bloom)
    content JSONB NOT NULL,                -- passage, question, options, answer, rationale
    source_url TEXT,
    eyd_reference TEXT,
    source_hash VARCHAR(64),               -- deduplicate
    is_ai_generated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quiz sessions
CREATE TABLE quiz_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    guild_id VARCHAR(20) NOT NULL,
    channel_id VARCHAR(20) NOT NULL,
    initiated_by VARCHAR(20) NOT NULL,
    module VARCHAR(10),
    sub_topic VARCHAR(100),
    difficulty INT,
    question_count INT DEFAULT 1,
    status VARCHAR(20) DEFAULT 'active',   -- 'active', 'completed', 'cancelled'
    started_at TIMESTAMPTZ DEFAULT NOW(),
    ended_at TIMESTAMPTZ
);

-- User responses (audit log)
CREATE TABLE user_responses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id UUID REFERENCES quiz_sessions(id),
    user_id UUID REFERENCES users(id),
    question_id UUID REFERENCES questions(id),
    selected_option VARCHAR(1),            -- 'A', 'B', 'C', 'D', 'E'
    is_correct BOOLEAN NOT NULL,
    latency_ms INT NOT NULL,
    score_awarded FLOAT DEFAULT 0,
    responded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_questions_module ON questions(module);
CREATE INDEX idx_questions_subtopic ON questions(sub_topic);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
CREATE INDEX idx_user_responses_session ON user_responses(session_id);
CREATE INDEX idx_user_responses_user ON user_responses(user_id);
CREATE INDEX idx_users_discord ON users(discord_id);
