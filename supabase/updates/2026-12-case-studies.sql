-- Optional: the site already shows these (src/lib/content.ts fills them while the database
-- fields are empty). This stores the Sheyisusu Fashion Hub and Campus Media Network case-study
-- problem and approach in the database too, so you can edit them in the admin.
-- Only fills fields that are still empty, so anything you wrote yourself is left alone. Safe to re-run.
begin;

update public.projects set data = jsonb_set(data, '{caseStudy,problem}', '["Good fashion pieces are scarce. The styles people actually want are hard to find, and when a brand has them, buyers can''t easily see what''s available, in which size and at what price.", "Sheyisusu Fashion Hub needed a proper website: one place where customers can see everything the brand has, buy it before it''s gone, and pay safely."]'::jsonb)
where slug = 'sheyisusu-fashion-hub' and coalesce(jsonb_array_length(data #> '{caseStudy,problem}'), 0) = 0;

update public.projects set data = jsonb_set(data, '{caseStudy,exploration,intro}', to_jsonb('I built a full online store, not just a catalogue. Customers browse men''s, women''s and kids'' sections, add pieces to a cart and pay with OPay without leaving the site, while the owner runs orders, products, customers and promotions from one back office.'::text))
where slug = 'sheyisusu-fashion-hub' and coalesce(data #>> '{caseStudy,exploration,intro}', '') = '';

update public.projects set data = jsonb_set(data, '{caseStudy,problem}', '["Campus blogs are scattered. Every university has its own blogs and student journalists, each on a different site or social page, so readers have to chase stories across many places.", "The students writing those stories put real work in, but have few ways to get paid for it."]'::jsonb)
where slug = 'campus-media-network' and coalesce(jsonb_array_length(data #> '{caseStudy,problem}'), 0) = 0;

update public.projects set data = jsonb_set(data, '{caseStudy,exploration,intro}', to_jsonb('Campus Media Network brings campus blogs from every university into one place. Readers get one feed they can filter by school, and creators earn stipends from their work through reader subscriptions and tips, paid out to their own bank accounts.'::text))
where slug = 'campus-media-network' and coalesce(data #>> '{caseStudy,exploration,intro}', '') = '';

commit;
