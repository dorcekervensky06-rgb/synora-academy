CREATE TABLE IF NOT EXISTS public.instructor_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  professional_title TEXT NOT NULL,
  expertise TEXT NOT NULL,
  qualifications TEXT NOT NULL,
  experience TEXT NOT NULL,
  motivation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_at TIMESTAMPTZ NULL,
  reviewed_by UUID NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
  review_note TEXT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS instructor_applications_one_pending_per_profile
  ON public.instructor_applications(profile_id) WHERE status = 'pending';

CREATE INDEX IF NOT EXISTS instructor_applications_status_submitted_idx
  ON public.instructor_applications(status, submitted_at DESC);
