// Tiny client for the Somewhat Tasks REST API.
export async function fetchTasks(base, key) {
  if (!base || !key) throw new Error('set SOMEWHAT_URL and SOMEWHAT_API_KEY');
  const res = await fetch(base.replace(/\/+$/, '') + '/api/tasks?status=all', {
    headers: { authorization: 'Bearer ' + key },
  });
  if (!res.ok) throw new Error('server returned HTTP ' + res.status);
  return (await res.json()).tasks || [];
}
