export function readChecks(rows) {
  if (!Array.isArray(rows)) throw new Error('Invalid check history');
  return rows.map(row => {
    if (typeof row.id !== 'string' || !Number.isFinite(Date.parse(row.checkedAt)) || !['no_changes','change_detected','source_unavailable'].includes(row.result)) throw new Error('Invalid check');
    return { id: row.id, checkedAt: row.checkedAt, result: row.result };
  }).sort((a,b) => Date.parse(b.checkedAt)-Date.parse(a.checkedAt) || b.id.localeCompare(a.id)).slice(0,50);
}
