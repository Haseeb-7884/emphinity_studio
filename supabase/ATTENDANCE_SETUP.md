# Putting attendance live

Run these once in the project folder, after replacing the parts in < >.

1. `npm install`
2. Create Hassan's login in the Supabase dashboard: Authentication > Users > Add user.
3. In the dashboard's SQL Editor, run `supabase/migrations/20261228000000_attendance.sql`, then:
   `insert into public.attendance_admins (user_id) select id from auth.users where email = '<admin email>';`
4. `npx supabase login`
5. `npx supabase secrets set --project-ref <project ref> ATTENDANCE_RP_ID=<yourdomain.com> ATTENDANCE_ORIGINS=https://<yourdomain.com>,https://www.<yourdomain.com>`
6. `npx supabase functions deploy attendance --project-ref <project ref>`
7. Push the code so the site is published.

Decide the final domain first. Changing ATTENDANCE_RP_ID later means every phone must be registered again.
To try it on this computer only, set ATTENDANCE_RP_ID=localhost and ATTENDANCE_ORIGINS=http://localhost:5173 first.

Before staff use it: check that a request with a fake `cf-connecting-ip` header is still refused from outside
the office, try one Android phone and one iPhone, and remove the test Wi-Fi.

If the office internet uses both IPv4 and IPv6, a phone may be refused even on the office Wi-Fi. In that case open
Admin > Attendance > Office Wi-Fi from that phone on the same Wi-Fi and press Register or Update.
