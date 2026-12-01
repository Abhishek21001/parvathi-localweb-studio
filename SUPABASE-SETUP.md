# Set up the Parvathi Studio Desk cloud CRM

This guide connects the private Studio Desk page to Supabase Auth and Postgres. You do not need to download the repository.

## Before you start

The Studio Desk now expects:
- A Supabase project
- The SQL schema in this repository, applied once
- An owner user created in Supabase Authentication
- The Supabase Project URL and browser-safe publishable key already configured in `js/config.js`

The site deliberately has no public sign-up form. Create the owner account from the Supabase dashboard.

## 1. Create a Supabase project

1. Open [Supabase Dashboard](https://supabase.com/dashboard).
2. Create a new project and choose the Free plan to begin.
3. Choose a strong database password. Keep it private and do not put it in GitHub or the website.
4. Choose the nearest available region for your users.

Supabase's current Free plan includes 500 MB of database storage and 50,000 monthly active users. Free projects may pause after one week of inactivity; the Free plan does not include automatic database backups. Review the [current plan details](https://supabase.com/pricing) before relying on it for important business records.

## 2. CRM tables and security policies (already applied)

The CRM schema has already been applied to the `parvathi-studio-desk` Supabase project in the South Asia (Mumbai) region. The migration creates both CRM tables, indexes, grants, and the row-level security policies listed below.

You do not need to run the SQL again. The source SQL remains in [schema.sql](https://github.com/Abhishek21001/parvathi-localweb-studio/blob/main/supabase/schema.sql) for reference and future environment setup.

This creates:
- `studio_leads` for customer enquiries
- `studio_quotes` for quotations
- Row Level Security policies so a signed-in user can only access rows whose `owner_id` matches their authenticated user ID
- No anonymous table grants

Do not skip the SQL policies. The browser-safe key is only safe to publish when table access is restricted by these policies.

## 3. Create your owner login

1. In Supabase, open **Authentication → Users**.
2. Click **Add user** and choose the option to create a user with an email and password (not public self-sign-up).
3. Use the studio owner's email address and set a strong, unique password.
4. Confirm/create the user and ensure the email is confirmed if the dashboard offers that option.
5. In **Authentication → Settings / General configuration**, turn off **Allow new users to sign up**. This still lets the owner account sign in, but prevents visitors from creating their own accounts. Manage any future accounts from the dashboard.

There is no registration form on the public Studio Desk page. This prevents random visitors from creating accounts through the site.

## 4. Supabase website configuration (already committed)

The Project URL and browser-safe publishable key are already configured in [js/config.js](https://github.com/Abhishek21001/parvathi-localweb-studio/blob/main/js/config.js). This uses only a publishable key; no database password, service-role key, or secret key is included.

The Supabase JavaScript client is loaded through its documented CDN build. See the [JavaScript installation guide](https://supabase.com/docs/reference/javascript/installing).

Do not replace the publishable key with a key labelled `service_role`, `secret`, or private.

## 5. Wait for the Cloudflare Pages deployment

1. Open [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Open **Workers & Pages → parvathi-localweb-studio → Deployments**.
3. Wait for the latest `main` deployment to show **Success**.
4. Open [Studio Desk](https://parvathi-localweb-studio.pages.dev/studio-desk.html).
5. Sign in with the owner email and password created in step 3.

## 6. Bring over records from the old browser-only Studio Desk

If this same browser still has your old Studio Desk records, the cloud workspace will show an **Old browser records found** prompt after sign-in.

Choose **Import old browser records**. The records will be copied into Supabase. The original local browser copy is kept as a backup; it is not deleted.

You can also use **Export backup** in the Studio Desk to create a JSON backup and **Import JSON backup** to restore records later.

## Security and operating notes

- Each row is scoped to the authenticated owner account by RLS. Adding another user does not automatically share the first user's records; team access needs an explicit team/organization model and different policies.
- Anyone who can sign into the owner account can access that account's CRM records. Use a strong, unique password and do not share it.
- Do not store payment card details, passwords, identity documents or other highly sensitive information in CRM notes.
- Export JSON backups regularly and keep them somewhere private. Supabase Free does not include automatic database backups.
- If the Free project pauses after inactivity, resume it from the Supabase dashboard.
- The Studio Desk page is marked `noindex` and is not in the public navigation, but those settings are not security controls. Authentication and RLS are the access controls.
- The quote's PDF is still created through **Print / Save PDF**; WhatsApp opens a message draft to the customer's number and does not attach the PDF automatically.
