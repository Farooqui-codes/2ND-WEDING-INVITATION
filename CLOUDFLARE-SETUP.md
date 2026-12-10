# Cloudflare Workers KV Setup Guide (Required for Unique Customer Links & Photo Uploads)

Is project mein **Paid ₹299 Wedding Card System** + **Admin Free Dashboard** (`worker.js` + `wrangler.jsonc`) ready hai. Har customer ke card ka data, photos aur orders save karne ke liye Cloudflare mein ek **free KV Namespace** connect karna hota hai.

## Sirf 3 Steps mein Connect Karein (1 Minute):

1. **Cloudflare Dashboard** (`dash.cloudflare.com`) kholein.
2. Left menu mein **Storage & Databases** → **KV** par jaayein → **Create a namespace** par click karein:
   - Name daalein: `INVITES_KV`
   - **Add** par click karein.
3. Ab **Workers & Pages** → apna project **`weding-invitations`** kholein → **Settings** → **Bindings** → **Add** par jaayein:
   - Type: **KV Namespace**
   - Variable name: **`INVITES_KV`** *(bilkul exact yahi naam rakhein)*
   - KV namespace: apna banaya hua `INVITES_KV` select karein aur **Save** karein.

## Optional: Admin Credentials / Session Secret Override
- Admin Dashboard URL: `/admin.html`
- Auth server-side (`worker.js` mein `HttpOnly` signed session cookie ke zariye) handle hoti hai — frontend HTML/JS mein koi username ya password nahi rakha gaya hai.
- Agar aap future mein custom credentials ya session secret set karna chahein, toh Cloudflare Worker → **Settings → Variables and Secrets** mein `ADMIN_USER`, `ADMIN_PASS`, aur `SESSION_SECRET` add kar sakte hain.
