import { auth } from './firebase';

export async function callServerApi<TResponse>(
  endpoint: string,
  payload: Record<string, unknown>
): Promise<TResponse> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to use CareerOS AI features.');
  }

  const token = await user.getIdToken();
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string } & TResponse;
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}.`);
  }

  return data;
}
