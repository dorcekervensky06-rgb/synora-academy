-- Questions des apprenants sur les PDF pédagogiques, avec réponses du formateur.
CREATE TABLE IF NOT EXISTS book_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL CHECK (char_length(question_text) BETWEEN 10 AND 3000),
  page_number INTEGER CHECK (page_number IS NULL OR page_number BETWEEN 1 AND 10000),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','answered','closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS book_question_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES book_questions(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reply_text TEXT NOT NULL CHECK (char_length(reply_text) BETWEEN 2 AND 3000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_book_questions_lesson_created
  ON book_questions(lesson_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_book_question_replies_question_created
  ON book_question_replies(question_id, created_at ASC);
