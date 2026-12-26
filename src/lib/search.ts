function clean(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

export function matchesWords(query: string, ...fields: (string | null)[]) {
  const text = clean(fields.join(' '));
  return clean(query).split(' ').every(word => text.includes(word));
}
