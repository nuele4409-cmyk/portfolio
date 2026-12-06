-- Optional: the site already shows these fixes (src/lib/content.ts). This stores them in
-- the database too. Puts the INSIDE! and UTME PrepGrid quotes back to the exact words people
-- said, adds creator rewards to the INSIDE! summary and drops "SWEP 200" from OSCESS
-- and marks it as a live prototype. Only changes text that still has the
-- old words, so anything you edited in the dashboard is left alone. Safe to re-run.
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

update public.projects
set data = jsonb_set(data, '{summary}',
  to_jsonb('Students at OAU had campus life spread across WhatsApp groups, loose PDFs and payment links. I built INSIDE!, one app with a social feed, e-library, CGPA calculator, an AI tutor, a marketplace, QR event tickets and creator rewards.'::text))
where slug = 'inside'
  and data->>'summary' = 'Students at OAU had campus life spread across WhatsApp groups, loose PDFs and payment links. I built INSIDE!, one app with a social feed, e-library, CGPA calculator, an AI tutor, a marketplace and QR event tickets.';

update public.projects
set data = jsonb_set(data, '{caseStudy,team}', to_jsonb('Lead developer on a team project'::text))
where slug = 'oscess'
  and data #>> '{caseStudy,team}' = 'Lead developer on a SWEP 200 team project';

update public.projects
set data = jsonb_set(jsonb_set(jsonb_set(data,
  '{platforms,0,label}', '"Live prototype"'),
  '{caseStudy,results,1,value}', '"Prototype"'),
  '{caseStudy,results,1,label}', '"Live at oscess.vercel.app"')
where slug = 'oscess'
  and data #>> '{platforms,0,label}' = 'Live site'
  and data #>> '{caseStudy,results,1,value}' = 'Live'
  and data #>> '{caseStudy,results,1,label}' = 'At oscess.vercel.app';

commit;
