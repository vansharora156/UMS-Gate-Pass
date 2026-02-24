-- ============================================
-- GATE PASS MANAGEMENT SYSTEM (LPU UMS)
-- Complete Database Schema (All Tables)
-- ============================================


-- ============================================
-- 1. USERS TABLE (All Roles)
-- ============================================

CREATE TABLE users (
    user_id        BIGSERIAL PRIMARY KEY,
    full_name      VARCHAR(100) NOT NULL,
    email          VARCHAR(120) UNIQUE NOT NULL,
    phone          VARCHAR(15),

    role           VARCHAR(30) NOT NULL CHECK (
                    role IN ('STUDENT','FACULTY','SECURITY','VENDOR','ADMIN','PARENT')
                  ),

    password_hash  TEXT NOT NULL,

    status         VARCHAR(20) DEFAULT 'ACTIVE' CHECK (
                    status IN ('ACTIVE','INACTIVE','BLOCKED')
                  ),

    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



-- ============================================
-- 2. HOSTEL TABLE
-- ============================================

CREATE TABLE hostels (
    hostel_id     BIGSERIAL PRIMARY KEY,
    hostel_name   VARCHAR(100) NOT NULL,

    hostel_type   VARCHAR(20) CHECK (
                    hostel_type IN ('BOYS','GIRLS')
                  ),

    warden_id     BIGINT REFERENCES users(user_id)
);



-- ============================================
-- 3. STUDENT PROFILE TABLE
-- ============================================

CREATE TABLE student_profiles (
    student_id      BIGINT PRIMARY KEY REFERENCES users(user_id),

    reg_no          VARCHAR(30) UNIQUE NOT NULL,
    department      VARCHAR(80),
    program         VARCHAR(50),
    year_of_study   INT,

    hostel_id       BIGINT REFERENCES hostels(hostel_id),
    room_no         VARCHAR(20),

    parent_id       BIGINT REFERENCES users(user_id),

    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



-- ============================================
-- 4. GATE PASS REQUEST TABLE (Core Workflow)
-- ============================================

CREATE TABLE gate_pass_requests (
    pass_id          BIGSERIAL PRIMARY KEY,

    student_id       BIGINT NOT NULL REFERENCES users(user_id),

    pass_type        VARCHAR(30) NOT NULL CHECK (
                      pass_type IN ('DAY_PASS','NIGHT_PASS','EMERGENCY_PASS','VENDOR_PASS')
                    ),

    reason           TEXT NOT NULL,

    from_datetime    TIMESTAMP NOT NULL,
    expected_return  TIMESTAMP NOT NULL,

    status           VARCHAR(20) DEFAULT 'PENDING' CHECK (
                      status IN ('PENDING','APPROVED','REJECTED','CANCELLED','EXPIRED')
                    ),

    requested_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



-- ============================================
-- 5. APPROVAL WORKFLOW TABLE
-- ============================================

CREATE TABLE gate_pass_approvals (
    approval_id      BIGSERIAL PRIMARY KEY,

    pass_id          BIGINT NOT NULL REFERENCES gate_pass_requests(pass_id),

    approver_id      BIGINT NOT NULL REFERENCES users(user_id),

    decision         VARCHAR(20) CHECK (
                      decision IN ('APPROVED','REJECTED')
                    ),

    remarks          TEXT,

    decision_time    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



-- ============================================
-- 6. QR CODE GENERATION TABLE
-- ============================================

CREATE TABLE gate_pass_qr (
    qr_id            BIGSERIAL PRIMARY KEY,

    pass_id          BIGINT UNIQUE NOT NULL REFERENCES gate_pass_requests(pass_id),

    qr_code_data     TEXT NOT NULL,

    generated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    is_active        BOOLEAN DEFAULT TRUE
);



-- ============================================
-- 7. SECURITY ENTRY/EXIT LOG TABLE
-- ============================================

CREATE TABLE gate_security_logs (
    log_id          BIGSERIAL PRIMARY KEY,

    pass_id         BIGINT NOT NULL REFERENCES gate_pass_requests(pass_id),

    security_id     BIGINT NOT NULL REFERENCES users(user_id),

    scan_type       VARCHAR(10) CHECK (
                      scan_type IN ('EXIT','ENTRY')
                    ),

    scan_time       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    gate_location   VARCHAR(100),

    remarks         TEXT
);



-- ============================================
-- 8. VENDOR ENTRY PASSES TABLE
-- ============================================

CREATE TABLE vendor_passes (
    vendor_pass_id    BIGSERIAL PRIMARY KEY,

    vendor_id         BIGINT NOT NULL REFERENCES users(user_id),

    company_name      VARCHAR(120),
    service_type      VARCHAR(100),

    valid_from        TIMESTAMP NOT NULL,
    valid_until       TIMESTAMP NOT NULL,

    assigned_zone     VARCHAR(100),

    status            VARCHAR(20) DEFAULT 'ACTIVE' CHECK (
                       status IN ('ACTIVE','EXPIRED','BLOCKED')
                     )
);



-- ============================================
-- 9. PARENT NOTIFICATION LOG TABLE
-- ============================================

CREATE TABLE parent_notifications (
    notification_id    BIGSERIAL PRIMARY KEY,

    student_id         BIGINT REFERENCES users(user_id),
    parent_id          BIGINT REFERENCES users(user_id),

    pass_id            BIGINT REFERENCES gate_pass_requests(pass_id),

    message            TEXT NOT NULL,

    sent_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



-- ============================================
-- 10. POLICY RULES TABLE (Admin Controls)
-- ============================================

CREATE TABLE gate_pass_policies (
    policy_id        BIGSERIAL PRIMARY KEY,

    max_passes_month INT DEFAULT 5,

    night_exit_allowed BOOLEAN DEFAULT FALSE,

    fee_due_block     BOOLEAN DEFAULT TRUE,

    parent_consent_required BOOLEAN DEFAULT TRUE,

    updated_by       BIGINT REFERENCES users(user_id),

    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);



-- ============================================
-- END OF GATE PASS SYSTEM SCHEMA
-- ============================================
