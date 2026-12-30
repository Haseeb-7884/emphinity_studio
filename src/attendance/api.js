const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/attendance`;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export async function callAttendance(action, data = {}, accessToken) {
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        apikey: anonKey,
        ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify({ ...data, action }),
    });
  } catch {
    throw new Error('No connection to the website. Check your internet and try again.');
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'Something went wrong. Please try again.');
  return body;
}
