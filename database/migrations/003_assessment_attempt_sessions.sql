-- One controlled attempt per learner and assessment.
-- Apply this migration to the SYNORA Academy staging database before enabling the exam flow.
CREATE TABLE IF NOT EXISTS assessment_attempt_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'in_progress'
    CHECK (status IN ('in_progress', 'submitted', 'forfeited')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  forfeited_at TIMESTAMPTZ,
  UNIQUE (assessment_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_assessment_sessions_student
  ON assessment_attempt_sessions(student_id, status);
