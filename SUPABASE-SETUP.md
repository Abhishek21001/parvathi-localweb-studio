# Set up the Parvathi Studio Desk cloud CRM

This guide connects the private Studio Desk page to Supabase Auth and Postgres. You do not need to download the repository.

## Before you start

The Studio Desk now expects:
- A Supabase project
- The SQL schema in this repository, applied once
- An owner user created in Supabase Authentication
- The Supabase Project URL and browser-safe publishable key added to `js/config.js`

The site deliberately has no public sign-up form. Create the owner account from the Supabase dashboard.

## 1. Create a Supabase project

1. Open [Supabase Dashboard](https://supabase.com/dashboard).
2. Create a new project and choose the Free plan to begin.
3. Choose a strong database password. Keep it private and do not put it in GitHub or the website.
4. Choose the nearest available region for your users.

Supabase's current Free plan includes 500 MB of database storage and 50,000 monthly active users. Free projects may pause after one week of inactivity; the Free plan does not include automatic database backups. Review the [current plan details](https://supabase.com/pricing) before relying on it for important business records.

## 2. Create the CRM tables and security policies

1. In the Supabase project, open **SQL Editor**.
2. Choose **New query**.
3. Open the [schema.sql file in this repository](https://github.com/Abhishek21001/parvathi-localweb-studio/blob/main/supabase/schema.sql).
4. Copy the entire SQL file into the SQL Editor.
5. Press **Run** and confirm it completes successfully.

This creates:
- `studio_leads` for customer enquiries
- `studio_quotes` for quotations
- Row Level Security policies so a signed-in user can only access rows whose `owner_id` matches their authenticated user ID
- No anonymous table grants

Do not skip the SQL policies. The browser-safe key is only safe to publish when table access is restricted by these policies.

## 3. Create your owner login

1. In Supabase, open **Authentication → Users**.
2. Choose **Add user** / **Create new user**.
3. Enter the email address you want to use for Studio Desk sign-in and set a strong password.
4. Confirm/create the user.
5. Keep public email sign-ups disabled in the Auth provider settings; manage any future accounts from the dashboard.

There is no registration form on the public Studio Desk page. This prevents random visitors from creating accounts through the site.

## 4. Copy the Project URL and publishable key

1. Open **Project Settings → API Keys** (the screen may also show the API URL under Project Settings → API).
2. Copy the **Project URL**.
3. Copy the **publishable key**. Current keys commonly begin with `sb_publishable_`. A legacy `anon` public key is also intended for browser clients.
4. Do not copy any key labelled `service_role`, `secret`, or private.

The Supabase JavaScript client is loaded through its documented CDN build. See the [JavaScript installation guide](https://supabase.com/docs/reference/javascript/installing).

## 5. Add the two public values to GitHub

1. Open [js/config.js in GitHub](https://github.com/Abhishek21001/parvathi-localweb-studio/blob/main/js/config.js).
2. Click the pencil icon to edit.
3. Find these two empty settings:

```js
supabaseUrl: "",
supabasePublishableKey: ""
```

4. Paste the Project URL and publishable key between the quotes. Keep the surrounding quotes and commas.
5. Commit the change to the `main` branch.

The publishable key is designed to be used in browser code. It is not a database password. **Never place a service-role key, secret key, database password or other private credential in `js/config.js`, HTML, JavaScript or a public GitHub repository.**

## 6. Wait for the Cloudflare Pages deployment

1. Open [Cloudflare Dashboard](https://dash.cloudflare.com/).
2. Open **Workers & Pages → parvathi-localweb-studio → Deployments**.
3. Wait for the latest `main` deployment to show **Success**.
4. Open [Studio Desk](https://parvathi-localweb-studio.pages.dev/studio-desk.html).
5. Sign in with the owner email and password created in step 3.

## 7. Bring over records from the old browser-only Studio Desk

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
