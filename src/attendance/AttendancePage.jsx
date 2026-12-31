import { useEffect, useState } from 'react';
import { browserSupportsWebAuthn, startAuthentication, startRegistration } from '@simplewebauthn/browser';
import { callAttendance } from './api';
import { getDeviceKey, getOrCreateDeviceKey, publicJwk, signWithDevice } from './deviceKey';
import { formatCnic } from './cnic';
import Logo from '../components/Logo.jsx';
import { useSiteData } from '../contexts/SiteDataContext.jsx';
import './attendance.css';

const time = (iso) =>
  new Date(iso).toLocaleTimeString('en-PK', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Karachi' });

function explain(error) {
  if (error?.name === 'NotAllowedError') {
    return 'The phone lock was cancelled or timed out. If your phone has no screen lock, set a PIN, pattern or password in its settings first.';
  }
  if (error?.name === 'NotSupportedError' || error?.name === 'ConstraintError') {
    return 'Set a screen lock (PIN, pattern, password or fingerprint) in your phone settings, then try again.';
  }
  return error?.message || 'Something went wrong. Please try again.';
}

// The CNIC is kept only while this browser tab is open.
const SAVED = 'attendance-cnic';

export default function AttendancePage() {
  const [step, setStep] = useState('cnic'); // cnic, register, ready
  const [cnic, setCnic] = useState(() => sessionStorage.getItem(SAVED) || '');
  const [code, setCode] = useState('');
  const [person, setPerson] = useState(null); // name, next, signedInAt, signedOutAt
  const { settings } = useSiteData();
  const [network, setNetwork] = useState('checking'); // checking, office, outside, unknown
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [now, setNow] = useState(() => new Date());

  // The server decides from the internet address, and checks it again on every action.
  // A failed check never opens the page, but doesn't close it on someone already in.
  const checkNetwork = () =>
    callAttendance('status').then(
      (s) => setNetwork(s.onOfficeNetwork === true ? 'office' : 'outside'),
      () => setNetwork((n) => (n === 'office' ? n : 'unknown')),
    );

  async function run(task) {
    setBusy(true);
    setMessage(null);
    try {
      const text = await task();
      if (text) setMessage({ ok: true, text });
    } catch (e) {
      setMessage({ ok: false, text: explain(e) });
      checkNetwork();
    } finally {
      setBusy(false);
    }
  }

  const openCnic = () =>
    run(async () => {
      const device = await getDeviceKey();
      const found = await callAttendance('session', { cnic, deviceKey: device && (await publicJwk(device)) });
      if (found.registered) sessionStorage.setItem(SAVED, cnic);
      else sessionStorage.removeItem(SAVED);
      setPerson(found.registered ? found : null);
      setStep(found.registered ? 'ready' : 'register');
    });

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    checkNetwork();
    const recheck = () => document.visibilityState === 'visible' && checkNetwork();
    const networkTimer = setInterval(recheck, 30000);
    document.addEventListener('visibilitychange', recheck);
    window.addEventListener('online', recheck);
    return () => {
      clearInterval(timer);
      clearInterval(networkTimer);
      document.removeEventListener('visibilitychange', recheck);
      window.removeEventListener('online', recheck);
    };
  }, []);

  // Coming back in the same tab: skip the CNIC once the office Wi-Fi is confirmed.
  useEffect(() => {
    if (network === 'office' && step === 'cnic' && sessionStorage.getItem(SAVED)) openCnic();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [network]);

  const submit = (task) => (event) => {
    event.preventDefault();
    task();
  };

  const register = () =>
    run(async () => {
      const device = await getOrCreateDeviceKey();
      const deviceKey = await publicJwk(device);
      const { options, challengeId } = await callAttendance('register-options', { cnic, code, deviceKey });
      const response = await startRegistration({ optionsJSON: options });
      const found = await callAttendance('register-verify', {
        challengeId,
        response,
        deviceKey,
        deviceSignature: await signWithDevice(device, `${options.challenge}|register`),
      });
      sessionStorage.setItem(SAVED, cnic);
      setCode('');
      setPerson(found);
      setStep('ready');
      return `This phone is now registered to ${found.name}.`;
    });

  const mark = (kind) =>
    run(async () => {
      const device = await getDeviceKey();
      if (!device) throw new Error('This phone is not registered. Ask your admin for a registration code.');
      const { options, challengeId } = await callAttendance('mark-options', { kind, deviceKey: await publicJwk(device) });
      const response = await startAuthentication({ optionsJSON: options });
      const done = await callAttendance('mark-verify', {
        challengeId,
        response,
        deviceSignature: await signWithDevice(device, `${options.challenge}|${kind}`),
      });
      setPerson(done);
      return kind === 'in' ? `Signed in at ${time(done.at)}` : `Signed out at ${time(done.at)}`;
    });

  if (!browserSupportsWebAuthn()) {
    return <main className="att-page"><div className="att att-staff card"><h1>Attendance</h1><p>Open this page in an up-to-date Chrome or Safari on your phone.</p></div></main>;
  }

  const brand = (
    <div className="att-brand">
      {settings.logo_url ? <img src={settings.logo_url} alt="" /> : <Logo className="att-logo" />}
      <span>Emfinity <b>Studio</b></span>
    </div>
  );

  // Nothing of the portal is shown until the server confirms a registered Wi-Fi.
  if (network !== 'office') {
    const retry = () => {
      setNetwork('checking');
      checkNetwork();
    };
    return (
      <main className="att-page">
        {brand}
        <div className="att att-staff card" role="alert">
          {network === 'checking' && <p>Checking your Wi-Fi…</p>}
          {network === 'outside' && (
            <>
              <h1>Please connect to the office Wi-Fi</h1>
              <p>Attendance opens only on the office Wi-Fi. Turn off mobile data and VPN, connect to it, then try again.</p>
            </>
          )}
          {network === 'unknown' && (
            <>
              <h1>Attendance can’t open right now</h1>
              <p>Your Wi-Fi could not be checked. Make sure you are connected to the office Wi-Fi, then try again.</p>
            </>
          )}
          {network !== 'checking' && <button className="btn-primary att-wide-button" onClick={retry}>Try again</button>}
        </div>
      </main>
    );
  }

  const result = (
    <div role="status" className={message && !busy ? `att-note ${message.ok ? 'att-good' : 'att-bad'}` : 'att-wait'}>
      {busy ? 'Please wait…' : message?.text}
    </div>
  );

  const cnicField = (
    <label>
      Your CNIC number
      <input className="att-code" value={cnic} onChange={(e) => setCnic(formatCnic(e.target.value))} inputMode="numeric" autoComplete="off" placeholder="00000-0000000-0" required />
    </label>
  );

  return (
    <main className="att-page">
      {brand}
      <div className="att att-staff card">
      <h1>{step === 'ready' ? person.name : 'Attendance'}</h1>
      <p className="att-date">
        {now.toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Karachi' })}, {time(now)}
      </p>

      {step === 'cnic' && (
        <form onSubmit={submit(openCnic)}>
          {cnicField}
          <button className="btn-primary att-wide-button" disabled={busy}>Continue</button>
          {result}
        </form>
      )}

      {step === 'register' && (
        <form onSubmit={submit(register)}>
          <p>This phone is not registered for this CNIC. Ask your admin for a code. You do this only once.</p>
          {cnicField}
          <label>
            Registration code
            <input className="att-code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} autoComplete="off" placeholder="ABCD-2345" required />
          </label>
          <button className="btn-primary att-wide-button" disabled={busy}>Register this phone</button>
          {result}
        </form>
      )}

      {step === 'ready' && (
        <section>
          <button className={`att-round att-round-${person.next}`} disabled={busy || person.next === 'done'} onClick={() => mark(person.next)}>
            {{ in: 'Sign in', out: 'Sign out', done: 'Done for today' }[person.next]}
          </button>
          {result}
          {!message && !busy && person.signedInAt && (
            <p>Signed in at {time(person.signedInAt)}{person.signedOutAt && `, signed out at ${time(person.signedOutAt)}`}</p>
          )}
        </section>
      )}

      </div>
    </main>
  );
}
