import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '@simplewebauthn/server';

export interface Config {
  // deno-lint-ignore no-explicit-any
  sql: any;
  rpID: string;
  origins: string[];
  timeZone: string;
  /** Address of the caller, or null when it can't be trusted. */
  clientIp: (req: Request) => string | null;
  /** Supabase user id for an access token, or null. */
  getUserId: (token: string) => Promise<string | null>;
}

class UserError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

const NOT_OFFICE = 'You are not on the office Wi-Fi. Turn off mobile data and VPN, connect to the office Wi-Fi and try again.';
const BAD_CODE = 'The CNIC or code is wrong, or the code has expired. Ask your admin for a new code.';
const NOT_REGISTERED = 'This phone is not registered. Ask your admin for a registration code.';
const PHONE_TAKEN = 'This phone is already registered to another employee.';
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** The only two places where attendance opens. */
const WIFI_PLACES: Record<string, string> = {
  office: 'Client office Wi-Fi',
  laptop: "Usman's laptop Wi-Fi",
};
const placeLabel = (place: unknown) => {
  const key = String(place);
  if (!Object.hasOwn(WIFI_PLACES, key)) throw new UserError('Choose one of the two Wi-Fis.');
  return WIFI_PLACES[key];
};

const enc = new TextEncoder();
const b64url = (b: Uint8Array) =>
  btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = (s: string) =>
  Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const sha256 = async (s: string) => b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s))));
const readCnic = (v: unknown) => {
  const digits = String(v ?? '').replace(/[\s-]/g, '');
  if (!/^[0-9]{13}$/.test(digits)) throw new UserError('Enter the 13 digits of the CNIC.');
  return digits;
};
const normalizeCode = (c: unknown) => String(c ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');

function newCode() {
  let out = '';
  while (out.length < 8) {
    const [b] = crypto.getRandomValues(new Uint8Array(1));
    if (b < 248) out += CODE_ALPHABET[b % 31];
  }
  return out;
}

/** Keep only the public parts, so the stored key and its id have one form. */
async function readDeviceKey(jwk: { kty?: string; crv?: string; x?: string; y?: string } | undefined) {
  if (jwk?.kty !== 'EC' || jwk.crv !== 'P-256' || typeof jwk.x !== 'string' || typeof jwk.y !== 'string') {
    throw new UserError('This browser is not supported. Update it and try again.');
  }
  const key = { crv: 'P-256', kty: 'EC', x: jwk.x, y: jwk.y };
  return { key, id: await sha256(JSON.stringify(key)) };
}

async function deviceSigned(jwk: JsonWebKey, signature: unknown, message: string) {
  try {
    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    return await crypto.subtle.verify(
      { name: 'ECDSA', hash: 'SHA-256' }, key, fromB64url(String(signature)), enc.encode(message),
    );
  } catch {
    return false;
  }
}

export function createHandler(cfg: Config) {
  const { sql, rpID, origins, timeZone } = cfg;

  async function officeNetwork(req: Request, db = sql): Promise<{ id: string; label: string } | null> {
    const ip = cfg.clientIp(req);
    if (!ip) return null;
    const [row] = await db`
      select id, label from public.attendance_networks where range >>= ${ip}::text::inet limit 1`;
    return row ?? null;
  }

  async function requireOffice(req: Request) {
    const network = await officeNetwork(req);
    if (!network) throw new UserError(NOT_OFFICE, 403);
    return network;
  }

  async function saveChallenge(challenge: string, purpose: string, codeHash: string | null = null) {
    await sql`delete from public.attendance_challenges where expires_at < now()`;
    const [row] = await sql`
      insert into public.attendance_challenges (challenge, purpose, code_hash)
      values (${challenge}, ${purpose}, ${codeHash}) returning id`;
    return row.id as string;
  }

  /** What the round button should do now: sign in, sign out, or nothing more today. */
  // deno-lint-ignore no-explicit-any
  async function nextStep(db: any, employeeId: string) {
    const [open] = await db`
      select check_in_at from public.attendance_records
      where employee_id = ${employeeId} and check_out_at is null and check_in_at > now() - interval '16 hours'
      order by check_in_at desc limit 1`;
    if (open) return { next: 'out', signedInAt: open.check_in_at };
    const [today] = await db`
      select check_in_at, check_out_at from public.attendance_records
      where employee_id = ${employeeId} and work_date = (now() at time zone ${timeZone})::date`;
    return today
      ? { next: 'done', signedInAt: today.check_in_at, signedOutAt: today.check_out_at }
      : { next: 'in' };
  }

  /** Each challenge works once, whether or not the attempt succeeds. */
  async function takeChallenge(id: unknown, purposes: string[]) {
    const [row] = await sql`
      delete from public.attendance_challenges
      where id::text = ${String(id)} and purpose = any(${purposes}) and expires_at > now()
      returning challenge, purpose, code_hash`;
    if (!row) throw new UserError('This took too long. Please try again.');
    return row as { challenge: string; purpose: string; code_hash: string | null };
  }

  // deno-lint-ignore no-explicit-any
  const employeeActions: Record<string, (body: any, req: Request) => Promise<unknown>> = {
    async status(_body, req) {
      return { onOfficeNetwork: !!(await officeNetwork(req)) };
    },

    /**
     * Sign in with a CNIC. A CNIC is not a secret, so it only opens the page on the
     * phone registered to it. Anywhere else the answer is the same for every CNIC.
     */
    async session(body, req) {
      await requireOffice(req);
      const cnic = readCnic(body.cnic);
      if (!body.deviceKey) return { registered: false };
      const key = await readDeviceKey(body.deviceKey);
      const [employee] = await sql`
        select e.id, e.full_name from public.attendance_devices d
        join public.attendance_employees e on e.id = d.employee_id and e.active
        where d.device_key_id = ${key.id} and d.revoked_at is null and e.cnic = ${cnic}`;
      if (!employee) return { registered: false };
      return { registered: true, name: employee.full_name, ...(await nextStep(sql, employee.id)) };
    },

    async 'register-options'(body, req) {
      await requireOffice(req);
      const codeHash = await sha256(normalizeCode(body.code));
      const [employee] = await sql`
        select e.id, e.full_name from public.attendance_codes c
        join public.attendance_employees e on e.id = c.employee_id and e.active
        where c.code_hash = ${codeHash} and c.expires_at > now() and e.cnic = ${readCnic(body.cnic)}`;
      if (!employee) throw new UserError(BAD_CODE);
      // Checked again on verify. Stopping here keeps a stray passkey off the phone.
      const device = await readDeviceKey(body.deviceKey);
      const [taken] = await sql`
        select 1 from public.attendance_devices
        where device_key_id = ${device.id} and revoked_at is null and employee_id <> ${employee.id}`;
      if (taken) throw new UserError(PHONE_TAKEN, 403);
      const options = await generateRegistrationOptions({
        rpName: 'Attendance',
        rpID,
        userName: employee.full_name,
        userDisplayName: employee.full_name,
        userID: enc.encode(employee.id),
        attestationType: 'none',
        // "required" = fingerprint, face, PIN, pattern or password of the phone itself.
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          residentKey: 'required',
          userVerification: 'required',
        },
      });
      return { options, challengeId: await saveChallenge(options.challenge, 'register', codeHash) };
    },

    async 'register-verify'(body, req) {
      await requireOffice(req);
      const ch = await takeChallenge(body.challengeId, ['register']);
      const device = await readDeviceKey(body.deviceKey);
      if (!(await deviceSigned(device.key, body.deviceSignature, `${ch.challenge}|register`))) {
        throw new UserError('Phone could not be registered. Please try again.');
      }
      const result = await verifyRegistrationResponse({
        response: body.response,
        expectedChallenge: ch.challenge,
        expectedOrigin: origins,
        expectedRPID: rpID,
        requireUserVerification: true,
      }).catch(() => null);
      if (!result?.verified || !result.registrationInfo) {
        throw new UserError('Phone could not be registered. Please try again.');
      }
      const { credential } = result.registrationInfo;

      // deno-lint-ignore no-explicit-any
      return await sql.begin(async (tx: any) => {
        const [code] = await tx`
          delete from public.attendance_codes where code_hash = ${ch.code_hash} and expires_at > now()
          returning employee_id`;
        if (!code) throw new UserError(BAD_CODE);
        const [employee] = await tx`
          select id, full_name from public.attendance_employees where id = ${code.employee_id} and active for update`;
        if (!employee) throw new UserError('This employee is not active.');
        const [taken] = await tx`
          select 1 from public.attendance_devices
          where device_key_id = ${device.id} and revoked_at is null and employee_id <> ${employee.id}`;
        if (taken) throw new UserError(PHONE_TAKEN, 403);
        await tx`
          update public.attendance_devices set revoked_at = now()
          where employee_id = ${employee.id} and revoked_at is null`;
        await tx`
          insert into public.attendance_devices
            (employee_id, credential_id, public_key, counter, transports, device_key, device_key_id, user_agent)
          values (${employee.id}, ${credential.id}, ${credential.publicKey}, ${credential.counter},
            ${credential.transports ?? []}, ${tx.json(device.key)}, ${device.id},
            ${(req.headers.get('user-agent') ?? '').slice(0, 300)})`;
        return { name: employee.full_name, ...(await nextStep(tx, employee.id)) };
      });
    },

    async 'mark-options'(body, req) {
      await requireOffice(req);
      if (body.kind !== 'in' && body.kind !== 'out') throw new UserError('Choose sign in or sign out.');
      const key = await readDeviceKey(body.deviceKey);
      const [device] = await sql`
        select credential_id, transports from public.attendance_devices
        where device_key_id = ${key.id} and revoked_at is null`;
      if (!device) throw new UserError(NOT_REGISTERED, 403);
      // Name the exact passkey, so a phone holding several never asks which one to use.
      const options = await generateAuthenticationOptions({
        rpID,
        userVerification: 'required',
        allowCredentials: [{ id: device.credential_id, transports: device.transports }],
      });
      return { options, challengeId: await saveChallenge(options.challenge, body.kind) };
    },

    async 'mark-verify'(body, req) {
      const network = await requireOffice(req);
      const ch = await takeChallenge(body.challengeId, ['in', 'out']);
      const [device] = await sql`
        select d.*, e.full_name from public.attendance_devices d
        join public.attendance_employees e on e.id = d.employee_id and e.active
        where d.credential_id = ${String(body.response?.id)} and d.revoked_at is null`;
      if (!device) throw new UserError(NOT_REGISTERED, 403);
      if (!(await deviceSigned(device.device_key, body.deviceSignature, `${ch.challenge}|${ch.purpose}`))) {
        throw new UserError(NOT_REGISTERED, 403);
      }
      const result = await verifyAuthenticationResponse({
        response: body.response,
        expectedChallenge: ch.challenge,
        expectedOrigin: origins,
        expectedRPID: rpID,
        requireUserVerification: true,
        credential: {
          id: device.credential_id,
          publicKey: new Uint8Array(device.public_key),
          counter: Number(device.counter),
          transports: device.transports,
        },
      }).catch(() => null);
      if (!result?.verified) throw new UserError('Your phone lock could not be confirmed. Please try again.', 403);

      // deno-lint-ignore no-explicit-any
      return await sql.begin(async (tx: any) => {
        await tx`select 1 from public.attendance_employees where id = ${device.employee_id} for update`;
        await tx`
          update public.attendance_devices set counter = ${result.authenticationInfo.newCounter}
          where id = ${device.id}`;
        if (ch.purpose === 'in') {
          const [row] = await tx`
            insert into public.attendance_records (employee_id, work_date, check_in_at, check_in_network, device_id)
            values (${device.employee_id}, (now() at time zone ${timeZone})::date, now(), ${network.label}, ${device.id})
            on conflict (employee_id, work_date) do nothing returning check_in_at`;
          if (!row) throw new UserError('You have already signed in today.', 409);
          return { name: device.full_name, kind: 'in', at: row.check_in_at, ...(await nextStep(tx, device.employee_id)) };
        }
        // Latest open check-in, so a shift that passes midnight can still be closed.
        const [row] = await tx`
          update public.attendance_records set check_out_at = now(), check_out_network = ${network.label}
          where id = (
            select id from public.attendance_records
            where employee_id = ${device.employee_id} and check_out_at is null
              and check_in_at > now() - interval '16 hours'
            order by check_in_at desc limit 1)
          returning check_out_at`;
        if (!row) throw new UserError('You have not signed in yet.', 409);
        return { name: device.full_name, kind: 'out', at: row.check_out_at, ...(await nextStep(tx, device.employee_id)) };
      });
    },
  };

  // deno-lint-ignore no-explicit-any
  type Tx = any;
  // Each admin action runs in a transaction that names the admin, for the change log.
  // deno-lint-ignore no-explicit-any
  const adminActions: Record<string, (body: any, req: Request, tx: Tx) => Promise<unknown>> = {
    async 'admin-overview'(_body, req, tx) {
      const current = await officeNetwork(req, tx);
      const networks = await tx`
        select label, range::text, created_at from public.attendance_networks order by created_at`;
      return {
        currentIp: cfg.clientIp(req),
        wifi: Object.entries(WIFI_PLACES).map(([place, label]) => {
          const saved = networks.filter((n: { label: string }) => n.label === label);
          return {
            place,
            label,
            current: current?.label === label,
            addresses: saved.map((n: { range: string }) => n.range),
            registeredAt: saved.at(-1)?.created_at ?? null,
          };
        }),
        employees: await tx`
          select e.id, e.full_name, right(e.cnic, 4) as cnic_end, e.active, d.created_at as phone_registered_at
          from public.attendance_employees e
          left join public.attendance_devices d on d.employee_id = e.id and d.revoked_at is null
          order by e.active desc, e.full_name`,
      };
    },

    /** Saves the connection the admin is on now as one of the two places, replacing its old address. */
    async 'admin-register-wifi'(body, req, tx) {
      const label = placeLabel(body.place);
      const ip = cfg.clientIp(req);
      if (!ip) throw new UserError('The website could not read this internet address.');
      // An IPv6 connection gives every device its own address inside one /64.
      const [{ range }] = await tx`
        select network(set_masklen(a, case family(a) when 4 then 32 else 64 end))::text as range
        from (select ${ip}::text::inet as a) s`;
      const [other] = await tx`
        select label from public.attendance_networks where range = ${range}::text::cidr and label <> ${label}`;
      if (other) throw new UserError(`You are on the ${other.label} now. Connect to the ${label} first.`, 409);
      // A connection can have an IPv4 and an IPv6 address, so each kind is replaced on its own.
      await tx`
        delete from public.attendance_networks
        where label = ${label} and family(range) = family(${range}::text::cidr) and range <> ${range}::text::cidr`;
      await tx`
        insert into public.attendance_networks (label, range) values (${label}, ${range}::text::cidr)
        on conflict (range) do nothing`;
    },

    async 'admin-remove-wifi'(body, _req, tx) {
      await tx`delete from public.attendance_networks where label = ${placeLabel(body.place)}`;
    },

    async 'admin-add-employee'(body, _req, tx) {
      const [row] = await tx`
        insert into public.attendance_employees (full_name, cnic)
        values (${String(body.name ?? '').trim()}, ${readCnic(body.cnic)})
        on conflict (cnic) do nothing returning id`;
      if (!row) throw new UserError('An employee with this CNIC already exists.', 409);
      return row;
    },

    async 'admin-set-employee'(body, _req, tx) {
      await tx`update public.attendance_employees set active = ${!!body.active} where id = ${body.id}`;
    },

    async 'admin-new-code'(body, _req, tx) {
      const code = newCode();
      await tx`delete from public.attendance_codes where employee_id = ${body.employeeId} or expires_at < now()`;
      await tx`
        insert into public.attendance_codes (code_hash, employee_id, expires_at)
        values (${await sha256(code)}, ${body.employeeId}, now() + interval '10 minutes')`;
      return { code: `${code.slice(0, 4)}-${code.slice(4)}`, minutes: 10 };
    },

    async 'admin-revoke-phone'(body, _req, tx) {
      await tx`
        update public.attendance_devices set revoked_at = now()
        where employee_id = ${body.employeeId} and revoked_at is null`;
    },

    async 'admin-records'(body, _req, tx) {
      return await tx`
        select r.id, r.employee_id, e.full_name, r.work_date::text, r.check_in_at, r.check_out_at,
          r.check_in_network, r.check_out_network, r.manual_reason
        from public.attendance_records r join public.attendance_employees e on e.id = r.employee_id
        where r.work_date between ${String(body.from)}::text::date and ${String(body.to)}::text::date
        order by r.work_date desc, e.full_name`;
    },

    /** Times are office wall-clock times, like 2026-12-28T09:00. */
    async 'admin-correct'(body, _req, tx) {
      const reason = String(body.reason ?? '').trim();
      if (reason.length < 3) throw new UserError('Write a reason for this change.');
      if (!body.checkIn) throw new UserError('Enter the sign-in time.');
      if (String(body.checkIn).slice(0, 10) !== body.date) throw new UserError('The sign-in must be on the chosen date.');
      const checkIn = String(body.checkIn);
      const checkOut = body.checkOut ? String(body.checkOut) : null;
      const [row] = await tx`
        insert into public.attendance_records (employee_id, work_date, check_in_at, check_out_at, manual_reason)
        values (${body.employeeId}, ${String(body.date)}::text::date,
          ${checkIn}::text::timestamp at time zone ${timeZone},
          ${checkOut}::text::timestamp at time zone ${timeZone}, ${reason})
        on conflict (employee_id, work_date) do update set
          check_in_at = excluded.check_in_at, check_out_at = excluded.check_out_at,
          manual_reason = excluded.manual_reason
        returning id`;
      return row;
    },

    async 'admin-log'(_body, _req, tx) {
      return await tx`
        select a.id, a.at, a.table_name, a.action, a.old_row, a.new_row, u.email as actor
        from public.attendance_audit a left join auth.users u on u.id = a.actor
        order by a.id desc limit 200`;
    },
  };

  async function runAdmin(action: string, body: unknown, req: Request) {
    const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
    const userId = token ? await cfg.getUserId(token) : null;
    if (!userId) throw new UserError('Please log in as an admin.', 401);
    const [admin] = await sql`select 1 from public.attendance_admins where user_id = ${userId}`;
    if (!admin) throw new UserError('Your account is not an attendance admin.', 403);
    return await sql.begin(async (tx: Tx) => {
      await tx`select set_config('attendance.actor', ${userId}, true)`;
      return await adminActions[action](body, req, tx);
    });
  }

  return async function handle(req: Request): Promise<Response> {
    const origin = req.headers.get('origin') ?? '';
    const headers: Record<string, string> = {
      'content-type': 'application/json',
      'cache-control': 'no-store',
      vary: 'Origin',
    };
    if (origins.includes(origin)) {
      headers['access-control-allow-origin'] = origin;
      headers['access-control-allow-headers'] = 'authorization, apikey, content-type';
      headers['access-control-allow-methods'] = 'POST';
    }
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const reply = (status: number, data: unknown) => new Response(JSON.stringify(data ?? {}), { status, headers });
    if (req.method !== 'POST') return reply(405, { error: 'Method not allowed' });

    try {
      const body = await req.json().catch(() => null);
      const action = String(body?.action);
      if (Object.hasOwn(employeeActions, action)) return reply(200, await employeeActions[action](body, req));
      if (Object.hasOwn(adminActions, action)) return reply(200, await runAdmin(action, body, req));
      return reply(404, { error: 'Unknown action' });
    } catch (e) {
      if (e instanceof UserError) return reply(e.status, { error: e.message });
      // Postgres input errors: bad value, broken rule, missing row.
      const code = (e as { code?: string }).code ?? '';
      if (/^(22|23)/.test(code)) return reply(400, { error: 'Those details are not valid. Check them and try again.' });
      console.error(e);
      return reply(500, { error: 'Something went wrong. Please try again.' });
    }
  };
}
