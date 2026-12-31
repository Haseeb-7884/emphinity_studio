import { useCallback, useEffect, useState } from 'react';
import { callAttendance } from './api';
import { formatCnic } from './cnic';
import './attendance.css';

const zone = 'Asia/Karachi';
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: zone });
const time = (iso) =>
  iso ? new Date(iso).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit', timeZone: zone }) : '';
const dateTime = (iso) => new Date(iso).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short', timeZone: zone });

// Quote every cell, and stop a name like "=1+1" from running as a spreadsheet formula.
const csvCell = (v) => {
  const s = String(v ?? '');
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};

const LOG_NAMES = {
  attendance_records: 'Attendance',
  attendance_networks: 'Wi-Fi',
  attendance_employees: 'Employee',
  attendance_devices: 'Phone',
};

function describe(entry, names) {
  const row = entry.new_row ?? entry.old_row;
  const what = { INSERT: 'added', UPDATE: 'changed', DELETE: 'removed' }[entry.action];
  const who = row.full_name ?? row.label ?? names[row.employee_id] ?? '';
  let detail = '';
  if (entry.table_name === 'attendance_records') {
    const span = (r) => (r ? `${time(r.check_in_at)} to ${time(r.check_out_at) || 'open'}` : '');
    detail = `${row.work_date}: ${[span(entry.old_row), span(entry.new_row)].filter(Boolean).join(' → ')}`;
    if (row.manual_reason) detail += ` (${row.manual_reason})`;
  } else if (entry.table_name === 'attendance_devices') {
    return `Phone ${row.revoked_at ? 'removed' : 'registered'}: ${who}`;
  } else if (entry.action === 'UPDATE') {
    detail = row.active ? 'turned on' : 'turned off';
  }
  return `${LOG_NAMES[entry.table_name]} ${what}: ${who} ${detail}`;
}

const TABS = { day: 'Daily attendance', history: 'History', employees: 'Employees', wifi: 'Office Wi-Fi', log: 'Change log' };

const clock24 = (iso) =>
  iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: zone }) : '';
const dayOf = (iso) => new Date(iso).toLocaleDateString('en-CA', { timeZone: zone });

/** getAccessToken: async () => the logged-in admin's Supabase access token. */
export default function AdminAttendance({ getAccessToken }) {
  const [overview, setOverview] = useState(null);
  const [range, setRange] = useState({ from: today(), to: today() });
  const [records, setRecords] = useState([]);
  const [tab, setTab] = useState('day');
  const [day, setDay] = useState(today());
  const [dayRecords, setDayRecords] = useState([]);
  const [log, setLog] = useState(null);
  const [name, setName] = useState('');
  const [cnic, setCnic] = useState('');
  const [code, setCode] = useState(null);
  const [fix, setFix] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const call = useCallback(
    async (action, data) => callAttendance(action, data, await getAccessToken()),
    [getAccessToken],
  );

  const refresh = useCallback(async () => {
    const [o, r, d] = await Promise.all([
      call('admin-overview'), call('admin-records', range), call('admin-records', { from: day, to: day }),
    ]);
    setOverview(o);
    setRecords(r);
    setDayRecords(d);
  }, [call, range, day]);

  useEffect(() => {
    let current = true;
    refresh().catch((e) => current && setError(e.message));
    return () => { current = false; };
  }, [refresh]);

  async function act(task) {
    setBusy(true);
    setError('');
    try {
      await task();
      await refresh();
      if (log) setLog(await call('admin-log'));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  const submit = (task) => (event) => {
    event.preventDefault();
    act(task);
  };

  const registerWifi = (w) =>
    window.confirm(`Is this device connected to the ${w.label} right now, with mobile data and VPN off?`) &&
    act(() => call('admin-register-wifi', { place: w.place }));

  function saveCorrection() {
    const next = new Date(`${fix.date}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    const outDate = fix.nextDay ? next.toISOString().slice(0, 10) : fix.date;
    return call('admin-correct', {
      employeeId: fix.employeeId,
      date: fix.date,
      checkIn: `${fix.date}T${fix.in}`,
      checkOut: fix.out ? `${outDate}T${fix.out}` : null,
      reason: fix.reason,
    }).then(() => setFix(null));
  }

  function downloadCsv() {
    const rows = [
      ['Date', 'Employee', 'Sign in', 'Sign out', 'Sign-in Wi-Fi', 'Sign-out Wi-Fi', 'Manual change reason'],
      ...records.map((r) => [r.work_date, r.full_name, time(r.check_in_at), time(r.check_out_at),
        r.check_in_network, r.check_out_network, r.manual_reason]),
    ];
    const blob = new Blob(['\ufeff', rows.map((r) => r.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `attendance-${range.from}-to-${range.to}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  if (!overview) {
    return (
      <div className="att att-wide">
        <h1>Attendance</h1>
        {error
          ? <p className="att-note att-bad">{error} If attendance has not been set up in Supabase yet, that has to be done first.</p>
          : <p>Loading…</p>}
      </div>
    );
  }

  const names = Object.fromEntries(overview.employees.map((e) => [e.id, e.full_name]));
  const onWifi = overview.wifi.find((w) => w.current);
  const byEmployee = Object.fromEntries(dayRecords.map((r) => [r.employee_id, r]));
  const people = overview.employees.filter((e) => e.active || byEmployee[e.id]);
  const left = dayRecords.filter((r) => r.check_out_at).length;
  const missing = people.length - dayRecords.length;

  const startFix = (e) => {
    const r = byEmployee[e.id];
    setFix({
      employeeId: e.id, name: e.full_name, date: day, in: clock24(r?.check_in_at), out: clock24(r?.check_out_at),
      nextDay: !!r?.check_out_at && dayOf(r.check_out_at) > day, reason: '',
    });
  };

  return (
    <div className="att att-wide">
      <h1>Attendance</h1>
      <nav className="att-tabs" aria-label="Attendance">
        {Object.entries(TABS).map(([key, text]) => (
          <button key={key} aria-current={tab === key ? 'page' : undefined} onClick={() => {
            setTab(key);
            setError('');
            if (key === 'log') act(async () => setLog(await call('admin-log')));
          }}>{text}</button>
        ))}
      </nav>
      {error && <p role="alert" className="att-note att-bad">{error}</p>}

      {tab === 'day' && (
        <section>
          <div className="att-row">
            <label>Day<input type="date" value={day} max={today()} onChange={(e) => { if (e.target.value) { setDay(e.target.value); setFix(null); } }} /></label>
            <button onClick={() => act(async () => {})} disabled={busy}>Refresh</button>
          </div>
          <dl className="att-counts">
            <div><dt>Present</dt><dd>{dayRecords.length}</dd></div>
            <div><dt>Not signed in</dt><dd>{missing}</dd></div>
            <div><dt>Signed out</dt><dd>{left}</dd></div>
          </dl>
          {fix && (
            <form className="att-panel" onSubmit={submit(saveCorrection)}>
              <h2>Change attendance for {fix.name}</h2>
              <div className="att-row">
                <label>Sign in<input type="time" value={fix.in} onChange={(e) => setFix({ ...fix, in: e.target.value })} required /></label>
                <label>Sign out<input type="time" value={fix.out} onChange={(e) => setFix({ ...fix, out: e.target.value })} /></label>
                <label className="att-check"><input type="checkbox" checked={fix.nextDay} onChange={(e) => setFix({ ...fix, nextDay: e.target.checked })} /> Signed out the next day</label>
                <label className="att-grow">Reason<input value={fix.reason} onChange={(e) => setFix({ ...fix, reason: e.target.value })} minLength="3" placeholder="Lost phone" required /></label>
              </div>
              <div className="att-row">
                <button className="att-main" disabled={busy}>Save change</button>
                <button type="button" onClick={() => setFix(null)}>Cancel</button>
              </div>
            </form>
          )}
          <div className="att-scroll">
            <table className="att-day">
              <thead><tr><th>Employee</th><th>Status</th><th>In</th><th>Out</th><th><span className="att-hidden">Change</span></th></tr></thead>
              <tbody>
                {people.map((e) => {
                  const r = byEmployee[e.id];
                  return (
                    <tr key={e.id}>
                      <td><strong>{e.full_name}</strong>{r?.manual_reason && <small> Changed: {r.manual_reason}</small>}</td>
                      <td><span className={`att-tag ${r ? 'att-good' : 'att-bad'}`}>{!r ? 'Not signed in' : r.check_out_at ? 'Signed out' : 'Present'}</span></td>
                      <td data-label="In">{time(r?.check_in_at) || '-'}</td><td data-label="Out">{time(r?.check_out_at) || '-'}</td>
                      <td><button onClick={() => startFix(e)} aria-label={`Change ${e.full_name}`}>Change</button></td>
                    </tr>
                  );
                })}
                {!people.length && <tr><td colSpan="5">No employees yet. Add them under Employees.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'history' && (
        <section>
        <h2>History</h2>
        <div className="att-row">
          <label>From<input type="date" value={range.from} max={range.to} onChange={(e) => e.target.value && setRange({ ...range, from: e.target.value })} /></label>
          <label>To<input type="date" value={range.to} min={range.from} onChange={(e) => e.target.value && setRange({ ...range, to: e.target.value })} /></label>
          <button onClick={() => act(async () => {})} disabled={busy}>Refresh</button>
          <button onClick={downloadCsv} disabled={!records.length}>Download CSV</button>
        </div>
        <div className="att-scroll">
          <table>
            <thead><tr><th>Date</th><th>Employee</th><th>In</th><th>Out</th><th>Wi-Fi</th><th>Manual change</th></tr></thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td>{r.work_date}</td><td>{r.full_name}</td><td>{time(r.check_in_at)}</td>
                  <td>{time(r.check_out_at) || '-'}</td><td>{r.check_in_network ?? '-'}</td><td>{r.manual_reason ?? ''}</td>
                </tr>
              ))}
              {!records.length && <tr><td colSpan="6">No attendance for these dates.</td></tr>}
            </tbody>
          </table>
        </div>
        </section>
      )}

      {tab === 'employees' && (
        <section>
        <h2>Employees</h2>
        <form className="att-row" onSubmit={submit(() => call('admin-add-employee', { name, cnic }).then(() => { setName(''); setCnic(''); }))}>
          <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} maxLength="120" required /></label>
          <label>CNIC<input value={cnic} onChange={(e) => setCnic(formatCnic(e.target.value))} inputMode="numeric" autoComplete="off" placeholder="00000-0000000-0" required /></label>
          <button className="att-main" disabled={busy}>Add employee</button>
        </form>
        {code && (
          <p className="att-note att-good">
            Code for {code.name}: <strong className="att-code">{code.code}</strong><br />
            Enter it with their CNIC on {code.name}'s own phone within {code.minutes} minutes, while you are with them.
          </p>
        )}
        <ul>
          {overview.employees.map((e) => (
            <li key={e.id}>
              <span>{e.full_name} <small>CNIC ending {e.cnic_end}, {!e.active ? 'inactive' : e.phone_registered_at ? 'phone registered' : 'no phone yet'}</small></span>
              {e.active && (
                <button disabled={busy} onClick={() => act(async () => setCode({ name: e.full_name, ...(await call('admin-new-code', { employeeId: e.id })) }))}>
                  {e.phone_registered_at ? 'Change phone' : 'Register phone'}
                </button>
              )}
              {e.phone_registered_at && <button disabled={busy} onClick={() => window.confirm(`Remove the phone of ${e.full_name}?`) && act(() => call('admin-revoke-phone', { employeeId: e.id }))}>Remove phone</button>}
              <button disabled={busy} onClick={() => act(() => call('admin-set-employee', { id: e.id, active: !e.active }))}>{e.active ? 'Deactivate' : 'Activate'}</button>
            </li>
          ))}
        </ul>
        </section>
      )}

      {tab === 'wifi' && (
        <section>
        <h2>Office Wi-Fi</h2>
        <p>
          Attendance opens only on these two Wi-Fis. {onWifi
            ? <>You are on the <strong>{onWifi.label}</strong> now.</>
            : 'You are not on either of them now.'}
        </p>
        <div className="att-wifi">
          {overview.wifi.map((w) => (
            <div key={w.place} className={`att-panel ${w.current ? 'att-wifi-on' : ''}`}>
              <h3>{w.label}</h3>
              <p>
                <span className={`att-tag ${w.registeredAt ? 'att-good' : 'att-bad'}`}>{w.registeredAt ? 'Registered' : 'Not registered yet'}</span>
                {w.current && <strong> You are here now</strong>}
              </p>
              {w.registeredAt && <p><small>Internet address {w.addresses.join(' and ')}, saved {dateTime(w.registeredAt)}</small></p>}
              {!w.current && (
                <button className="att-main" disabled={busy} onClick={() => registerWifi(w)}>
                  {w.registeredAt ? 'Update: I am on this Wi-Fi now' : 'Register: I am on this Wi-Fi now'}
                </button>
              )}
              {w.registeredAt && <button disabled={busy} onClick={() => window.confirm(`Remove the ${w.label}? Attendance will stop opening there.`) && act(() => call('admin-remove-wifi', { place: w.place }))}>Remove</button>}
            </div>
          ))}
        </div>
        <p><small>If attendance stops opening at the office, its internet address has changed. Connect to the office Wi-Fi, open this page and press Update.</small></p>
        </section>
      )}

      {tab === 'log' && (
        <section>
          <h2>Change log</h2>
          {log && <ul>{log.map((l) => <li key={l.id}><span>{describe(l, names)} <small>{dateTime(l.at)}{l.actor ? `, by ${l.actor}` : ''}</small></span></li>)}</ul>}
        </section>
      )}
    </div>
  );
}
