/** Never accept navigation URLs, account IDs or business data from a push. */
export function notificationIdFromPush(data: unknown): string | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const id = (data as { notificationId?: unknown }).notificationId;
  return typeof id === 'string' &&
    /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i.test(id)
    ? id.toLowerCase()
    : undefined;
}
