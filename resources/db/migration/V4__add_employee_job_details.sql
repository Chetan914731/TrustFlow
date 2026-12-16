ALTER TABLE users
ADD COLUMN job_title VARCHAR(100) NULL,
ADD COLUMN department VARCHAR(100) NULL;

CREATE INDEX idx_users_job_title ON users(job_title);
CREATE INDEX idx_users_department ON users(department);