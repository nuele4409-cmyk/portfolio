-- Puts the case-study quotes on INSIDE! and UTME PrepGrid back to the exact words the
-- people said. Only changes a quote that still has the old reworded text, so a quote you
-- already edited in the dashboard is left alone. Safe to re-run.
begin;

update public.projects
set data = jsonb_set(data, '{caseStudy,quote,text}',
  to_jsonb('Big NIFS! 𓃵 doesn''t waste time talking—he takes an idea and pushes a working iOS and Android build before most people finish planning.'::text))
where slug = 'inside'
  and data #>> '{caseStudy,quote,text}' = 'Big NIFS! 𓃵 doesn''t waste time talking. He takes an idea and has a working iOS and Android build out before most people finish planning.';

update public.projects
set data = jsonb_set(data, '{caseStudy,quote,text}',
  to_jsonb('Thousands of students logged in at once and the CBT site never crashed once. The kids got used to the timer before their actual exam.'::text))
where slug = 'utme-prepgrid'
  and data #>> '{caseStudy,quote,text}' = 'Thousands of students logged in at once and the CBT site never crashed. The kids got used to the timer before their real exam.';

commit;
