/** A post or note is keyed by its `slug`, which is its public URL. */
export const entryId = (data: Record<string, unknown>) => String(data.slug);
