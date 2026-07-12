export const fmt = (value?: string) => value
  ? new Intl.DateTimeFormat(undefined, {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: value.includes('T') ? 'numeric' : undefined,
      minute: value.includes('T') ? '2-digit' : undefined,
    }).format(new Date(value))
  : '—';
