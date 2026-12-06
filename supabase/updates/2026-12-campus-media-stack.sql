-- Optional: the site already shows this (src/lib/content.ts). Stores Campus Media Network's
-- full stack in the database too. Only changes it if it still says just "Paystack". Safe to re-run.
update public.projects
set data = jsonb_set(data, '{caseStudy,tools}',
  '["JavaScript", "Tailwind CSS", "Supabase", "PostgreSQL", "Supabase Auth", "Supabase Edge Functions", "Paystack", "Vercel"]'::jsonb)
where slug = 'campus-media-network'
  and data #> '{caseStudy,tools}' = '["Paystack"]'::jsonb;
