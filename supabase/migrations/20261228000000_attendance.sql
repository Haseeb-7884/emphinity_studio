-- Attendance: phone passkeys + approved office networks.
-- RLS is on with no policies: browsers can't touch these tables. Only the
-- "attendance" edge function (direct database connection) reads and writes them.

create table public.attendance_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.attendance_employees (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) between 1 and 120),
  cnic text not null unique check (cnic ~ '^[0-9]{13}$'),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.attendance_networks (
  id uuid primary key default gen_random_uuid(),
  label text not null check (length(trim(label)) between 1 and 80),
  -- Narrow ranges only, so nobody can approve a whole provider by mistake.
  range cidr not null unique
    check (masklen(range) >= case family(range) when 4 then 28 else 56 end),
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

-- One-time codes an admin gives an employee to register a phone.
create table public.attendance_codes (
  code_hash text primary key,
  employee_id uuid not null references public.attendance_employees (id) on delete cascade,
  expires_at timestamptz not null
);

create table public.attendance_devices (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.attendance_employees (id),
  credential_id text not null unique,
  public_key bytea not null,
  counter bigint not null default 0,
  transports text[] not null default '{}',
  -- Key that never leaves this browser. Passkeys can sync to the owner's other
  -- devices, this can't, so it ties check-in to the one registered phone.
  device_key jsonb not null,
  device_key_id text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create unique index attendance_one_phone_per_employee
  on public.attendance_devices (employee_id) where revoked_at is null;
create unique index attendance_one_employee_per_phone
  on public.attendance_devices (device_key_id) where revoked_at is null;

create table public.attendance_challenges (
  id uuid primary key default gen_random_uuid(),
  challenge text not null,
  purpose text not null check (purpose in ('register', 'in', 'out')),
  code_hash text,
  expires_at timestamptz not null default now() + interval '3 minutes'
);

create table public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.attendance_employees (id),
  work_date date not null,
  check_in_at timestamptz not null,
  check_out_at timestamptz,
  check_in_network text,
  check_out_network text,
  device_id uuid references public.attendance_devices (id),
  manual_reason text,
  unique (employee_id, work_date),
  check (check_out_at is null or check_out_at > check_in_at)
);
create index on public.attendance_records (work_date);

create table public.attendance_audit (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  actor uuid, -- admin user id; null for the employee's own check-in or a direct database edit
  table_name text not null,
  action text not null,
  old_row jsonb,
  new_row jsonb
);

create function public.attendance_write_audit() returns trigger
language plpgsql set search_path = '' as $$
begin
  insert into public.attendance_audit (actor, table_name, action, old_row, new_row)
  values (
    nullif(current_setting('attendance.actor', true), '')::uuid, tg_table_name, tg_op,
    -- CNIC numbers stay out of the log.
    case when tg_op <> 'INSERT' then to_jsonb(old) - 'cnic' end,
    case when tg_op <> 'DELETE' then to_jsonb(new) - 'cnic' end
  );
  return null;
end $$;

create trigger audit after insert or update or delete on public.attendance_records
  for each row execute function public.attendance_write_audit();
create trigger audit after insert or update or delete on public.attendance_networks
  for each row execute function public.attendance_write_audit();
create trigger audit after insert or update or delete on public.attendance_employees
  for each row execute function public.attendance_write_audit();
create trigger audit after insert or delete or update of revoked_at on public.attendance_devices
  for each row execute function public.attendance_write_audit();

create function public.attendance_audit_is_append_only() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'The attendance log cannot be changed';
end $$;
create trigger append_only before update or delete on public.attendance_audit
  for each row execute function public.attendance_audit_is_append_only();

alter table public.attendance_admins enable row level security;
alter table public.attendance_employees enable row level security;
alter table public.attendance_networks enable row level security;
alter table public.attendance_codes enable row level security;
alter table public.attendance_devices enable row level security;
alter table public.attendance_challenges enable row level security;
alter table public.attendance_records enable row level security;
alter table public.attendance_audit enable row level security;
