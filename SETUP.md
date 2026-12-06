# Christmas Wish Maker: going live

Do these in order. Test everything in Bachs SANDBOX first, then switch to live.

## 1. GitHub
Create a free account at github.com. Create a new repository named `christmas-wish-maker` and upload every file in this folder (the unzipped project). Do NOT upload a `node_modules` folder.

## 2. Supabase (the database)
1. Create a free project at supabase.com.
2. Open SQL Editor, paste the contents of `supabase.sql`, press Run.
3. Project Settings > API: copy the Project URL and the `service_role` key. Keep the service_role key private.

## 3. Bachs (sandbox)
1. Developer Portal > API keys > Create Secret Key. Scopes: View payments, Create & charge only. Use a SANDBOX key (starts `sk_sandbox_`).
2. Copy the key once and keep it private.

## 4. Vercel (hosting)
1. Create a free account at vercel.com with your GitHub login.
2. Add New > Project > import `christmas-wish-maker`.
3. Before deploying, add these Environment Variables:
   - `BACHS_API_KEY`      = your sandbox key
   - `BACHS_WEBHOOK_SECRET` = (leave blank for now, add in step 5)
   - `SUPABASE_URL`       = Project URL
   - `SUPABASE_SERVICE_KEY` = service_role key
   - `SITE_URL`           = your Vercel address, e.g. https://christmas-wish-maker.vercel.app (set after first deploy, then redeploy)
4. Deploy.

## 5. Webhook
1. Bachs Developer Portal > Webhook > add endpoint: `https://YOUR-SITE/api/webhook`
2. Subscribe it to the event `checkout.completed`.
3. Copy the endpoint's signing secret into Vercel as `BACHS_WEBHOOK_SECRET`, then redeploy.

## 6. Test in sandbox
Make a card on your site, pay with a sandbox test payment, confirm you land on "Your card is ready", open the link on another phone.

## 7. Go live
Only after the test works: create a LIVE key (`sk_live_`), put it in `BACHS_API_KEY`, create a live webhook endpoint with its own secret, redeploy.

## Local testing (no real payments)
`npm install` then `npm run dev` and open http://localhost:3000. This uses a pretend payment.

