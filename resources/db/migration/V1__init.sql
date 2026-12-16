CREATE TABLE users (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 email VARCHAR(120) NOT NULL UNIQUE,
 username VARCHAR(80) NOT NULL UNIQUE,
 password_hash VARCHAR(255) NOT NULL,
 display_name VARCHAR(120) NOT NULL,
 status VARCHAR(20) NOT NULL,
 normal_work_start TIME,
 normal_work_end TIME,
 failed_login_count INT NOT NULL DEFAULT 0,
 created_at DATETIME(6) NOT NULL,
 updated_at DATETIME(6) NOT NULL,
 INDEX idx_users_status(status)
);
CREATE TABLE roles (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 name VARCHAR(80) NOT NULL UNIQUE,
 description VARCHAR(255),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL
);
CREATE TABLE permissions (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 code VARCHAR(100) NOT NULL UNIQUE,
 description VARCHAR(255) NOT NULL,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL
);
CREATE TABLE user_roles (
 user_id BIGINT NOT NULL, role_id BIGINT NOT NULL,
 PRIMARY KEY(user_id,role_id), CONSTRAINT fk_ur_user FOREIGN KEY(user_id) REFERENCES users(id), CONSTRAINT fk_ur_role FOREIGN KEY(role_id) REFERENCES roles(id)
);
CREATE TABLE role_permissions (
 role_id BIGINT NOT NULL, permission_id BIGINT NOT NULL,
 PRIMARY KEY(role_id,permission_id), CONSTRAINT fk_rp_role FOREIGN KEY(role_id) REFERENCES roles(id), CONSTRAINT fk_rp_perm FOREIGN KEY(permission_id) REFERENCES permissions(id)
);
CREATE TABLE resource_types (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 name VARCHAR(80) NOT NULL UNIQUE, description VARCHAR(255), created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL
);
CREATE TABLE resources (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 name VARCHAR(120) NOT NULL,
 resource_type_id BIGINT NOT NULL,
 sensitivity VARCHAR(20) NOT NULL,
 owner VARCHAR(120), active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL,
 CONSTRAINT fk_resource_type FOREIGN KEY(resource_type_id) REFERENCES resource_types(id), INDEX idx_resource_sensitivity(sensitivity)
);
CREATE TABLE permission_resources (
 permission_id BIGINT NOT NULL, resource_id BIGINT NOT NULL,
 PRIMARY KEY(permission_id,resource_id), CONSTRAINT fk_pr_perm FOREIGN KEY(permission_id) REFERENCES permissions(id), CONSTRAINT fk_pr_resource FOREIGN KEY(resource_id) REFERENCES resources(id)
);
CREATE TABLE devices (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 user_id BIGINT NOT NULL,
 fingerprint VARCHAR(128) NOT NULL,
 name VARCHAR(120) NOT NULL,
 platform VARCHAR(80), status VARCHAR(20) NOT NULL,
 trust_score INT NOT NULL DEFAULT 50,
 managed BOOLEAN NOT NULL DEFAULT FALSE,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL,
 CONSTRAINT fk_device_user FOREIGN KEY(user_id) REFERENCES users(id), INDEX idx_device_user(user_id), INDEX idx_device_fingerprint(fingerprint)
);
CREATE TABLE sessions (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 user_id BIGINT NOT NULL,
 device_id BIGINT,
 session_token_hash VARCHAR(128) NOT NULL UNIQUE,
 status VARCHAR(30) NOT NULL,
 current_risk INT NOT NULL DEFAULT 0,
 current_confidence INT NOT NULL DEFAULT 0,
 last_evaluated_at DATETIME(6), expires_at DATETIME(6), revoked_at DATETIME(6), revocation_reason VARCHAR(500),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL,
 CONSTRAINT fk_session_user FOREIGN KEY(user_id) REFERENCES users(id), CONSTRAINT fk_session_device FOREIGN KEY(device_id) REFERENCES devices(id), INDEX idx_session_user_status(user_id,status), INDEX idx_session_expiry(expires_at)
);
CREATE TABLE access_requests (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 user_id BIGINT NOT NULL, resource_id BIGINT NOT NULL, device_id BIGINT, session_id BIGINT,
 action VARCHAR(20) NOT NULL, source_ip VARCHAR(64) NOT NULL, location VARCHAR(120), requested_at DATETIME(6) NOT NULL, decision VARCHAR(40),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL,
 CONSTRAINT fk_access_user FOREIGN KEY(user_id) REFERENCES users(id), CONSTRAINT fk_access_resource FOREIGN KEY(resource_id) REFERENCES resources(id), CONSTRAINT fk_access_device FOREIGN KEY(device_id) REFERENCES devices(id), CONSTRAINT fk_access_session FOREIGN KEY(session_id) REFERENCES sessions(id),
 INDEX idx_access_user_time(user_id,created_at), INDEX idx_access_resource_time(resource_id,created_at), INDEX idx_access_decision_time(decision,created_at)
);
CREATE TABLE access_request_contexts (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, access_request_id BIGINT NOT NULL UNIQUE,
 user_agent VARCHAR(120), country VARCHAR(120), city VARCHAR(120), new_device BOOLEAN NOT NULL DEFAULT FALSE, unusual_time BOOLEAN NOT NULL DEFAULT FALSE, unusual_location BOOLEAN NOT NULL DEFAULT FALSE, unusual_resource BOOLEAN NOT NULL DEFAULT FALSE, unusual_action BOOLEAN NOT NULL DEFAULT FALSE, requests_last_hour INT NOT NULL DEFAULT 0, baseline_requests_per_hour INT NOT NULL DEFAULT 0, behavioral_anomaly BOOLEAN NOT NULL DEFAULT FALSE,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_context_request FOREIGN KEY(access_request_id) REFERENCES access_requests(id)
);
CREATE TABLE risk_assessments (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, access_request_id BIGINT NOT NULL UNIQUE, overall_score DOUBLE NOT NULL, previous_score DOUBLE NOT NULL, delta DOUBLE NOT NULL, velocity DOUBLE NOT NULL, confidence_score DOUBLE NOT NULL, classification VARCHAR(20) NOT NULL,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_risk_request FOREIGN KEY(access_request_id) REFERENCES access_requests(id), INDEX idx_risk_request(access_request_id)
);
CREATE TABLE risk_factors (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, risk_assessment_id BIGINT NOT NULL, factor VARCHAR(60) NOT NULL, score DOUBLE NOT NULL, weight DOUBLE NOT NULL, contribution DOUBLE NOT NULL, explanation VARCHAR(500) NOT NULL,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_factor_assessment FOREIGN KEY(risk_assessment_id) REFERENCES risk_assessments(id), INDEX idx_factor_assessment(risk_assessment_id)
);
CREATE TABLE behavior_profiles (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, user_id BIGINT NOT NULL UNIQUE, observation_count INT NOT NULL DEFAULT 0, avg_requests_per_hour DOUBLE NOT NULL DEFAULT 0, std_requests_per_hour DOUBLE NOT NULL DEFAULT 0, normal_locations VARCHAR(500), normal_devices VARCHAR(500), common_resources VARCHAR(1000), common_actions VARCHAR(1000),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_behavior_user FOREIGN KEY(user_id) REFERENCES users(id)
);
CREATE TABLE behavior_events (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, user_id BIGINT NOT NULL, event_type VARCHAR(40) NOT NULL, severity INT NOT NULL, event_time DATETIME(6) NOT NULL, details VARCHAR(1000),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_behavior_event_user FOREIGN KEY(user_id) REFERENCES users(id), INDEX idx_behavior_user_time(user_id,event_time), INDEX idx_behavior_type_time(event_type,event_time)
);
CREATE TABLE risk_history (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, user_id BIGINT NOT NULL, risk_score DOUBLE NOT NULL, confidence_score DOUBLE NOT NULL, delta DOUBLE NOT NULL, velocity DOUBLE NOT NULL, recorded_at DATETIME(6) NOT NULL, trigger_event VARCHAR(120),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_risk_history_user FOREIGN KEY(user_id) REFERENCES users(id), INDEX idx_risk_history_user_time(user_id,recorded_at)
);
CREATE TABLE policies (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, policy_key VARCHAR(100) NOT NULL UNIQUE, name VARCHAR(160) NOT NULL, description VARCHAR(500), status VARCHAR(20) NOT NULL, active_version INT NOT NULL DEFAULT 0,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL
);
CREATE TABLE policy_versions (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, policy_id BIGINT NOT NULL, version INT NOT NULL, created_by VARCHAR(120) NOT NULL, change_summary VARCHAR(1000), effective_from DATETIME(6) NOT NULL, effective_to DATETIME(6), immutable_snapshot BOOLEAN NOT NULL DEFAULT TRUE,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_policy_version_policy FOREIGN KEY(policy_id) REFERENCES policies(id), UNIQUE KEY uk_policy_version(policy_id,version)
);
CREATE TABLE policy_rules (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, policy_version_id BIGINT NOT NULL, priority INT NOT NULL, name VARCHAR(160) NOT NULL, effect VARCHAR(30) NOT NULL, enabled BOOLEAN NOT NULL DEFAULT TRUE,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_rule_version FOREIGN KEY(policy_version_id) REFERENCES policy_versions(id), INDEX idx_rule_version_priority(policy_version_id,priority)
);
CREATE TABLE policy_conditions (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, policy_rule_id BIGINT NOT NULL, field VARCHAR(80) NOT NULL, operator VARCHAR(20) NOT NULL, expected_value VARCHAR(500) NOT NULL,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_condition_rule FOREIGN KEY(policy_rule_id) REFERENCES policy_rules(id), INDEX idx_condition_rule(policy_rule_id)
);
CREATE TABLE policy_actions (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, policy_rule_id BIGINT NOT NULL, effect VARCHAR(30) NOT NULL, parameters VARCHAR(500),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_action_rule FOREIGN KEY(policy_rule_id) REFERENCES policy_rules(id)
);
CREATE TABLE decisions (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, access_request_id BIGINT NOT NULL UNIQUE, risk_assessment_id BIGINT NOT NULL, policy_version_id BIGINT NOT NULL, decision VARCHAR(40) NOT NULL, evaluated_at DATETIME(6) NOT NULL, valid_until DATETIME(6), explanation VARCHAR(1000) NOT NULL,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_decision_request FOREIGN KEY(access_request_id) REFERENCES access_requests(id), CONSTRAINT fk_decision_risk FOREIGN KEY(risk_assessment_id) REFERENCES risk_assessments(id), CONSTRAINT fk_decision_policy FOREIGN KEY(policy_version_id) REFERENCES policy_versions(id), INDEX idx_decision_request(access_request_id), INDEX idx_decision_policy(policy_version_id)
);
CREATE TABLE decision_reasons (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, decision_id BIGINT NOT NULL, factor VARCHAR(80) NOT NULL, contribution DOUBLE NOT NULL, message VARCHAR(1000) NOT NULL,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_reason_decision FOREIGN KEY(decision_id) REFERENCES decisions(id), INDEX idx_reason_decision(decision_id)
);
CREATE TABLE session_restrictions (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, session_id BIGINT NOT NULL, restriction_type VARCHAR(80) NOT NULL, reason VARCHAR(500) NOT NULL, applied_at DATETIME(6) NOT NULL, expires_at DATETIME(6), active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_restriction_session FOREIGN KEY(session_id) REFERENCES sessions(id), INDEX idx_restriction_session(session_id)
);
CREATE TABLE security_events (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, user_id BIGINT, event_type VARCHAR(40) NOT NULL, severity INT NOT NULL, event_time DATETIME(6) NOT NULL, source VARCHAR(120), details VARCHAR(1500),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_security_user FOREIGN KEY(user_id) REFERENCES users(id), INDEX idx_security_user_time(user_id,event_time), INDEX idx_security_type_time(event_type,event_time)
);
CREATE TABLE audit_logs (
 id BIGINT PRIMARY KEY AUTO_INCREMENT, actor_id BIGINT, event_type VARCHAR(80) NOT NULL, target_type VARCHAR(120), target_id BIGINT, result VARCHAR(40) NOT NULL, risk_score DOUBLE, policy_version INT, details VARCHAR(2000) NOT NULL, integrity_hash VARCHAR(128) NOT NULL,
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, CONSTRAINT fk_audit_actor FOREIGN KEY(actor_id) REFERENCES users(id), INDEX idx_audit_actor_time(actor_id,created_at), INDEX idx_audit_type_time(event_type,created_at)
);
