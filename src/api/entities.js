import { supabase } from '@/lib/supabaseClient';

const TABLES = {
  Cliente: 'clienti',
  Immobile: 'immobili',
  Contratto: 'contratti',
  Visita: 'visite',
  Attivita: 'attivita',
  Comunicazione: 'comunicazioni',
  TemplatMessaggio: 'templat_messaggi',
  Cartella: 'cartelle',
  Progetto: 'progetti',
};

function parseOrderBy(orderBy) {
  if (!orderBy) return null;
  const desc = orderBy.startsWith('-');
  return { col: desc ? orderBy.slice(1) : orderBy, asc: !desc };
}

function applyOrder(query, orderBy) {
  const o = parseOrderBy(orderBy);
  if (!o) return query;
  return query.order(o.col, { ascending: o.asc, nullsFirst: false });
}

function applyLimit(query, limit) {
  return typeof limit === 'number' ? query.limit(limit) : query;
}

function applyFilter(query, criteria) {
  if (!criteria) return query;
  for (const [k, v] of Object.entries(criteria)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) query = query.in(k, v);
    else if (v === null) query = query.is(k, null);
    else query = query.eq(k, v);
  }
  return query;
}

function unwrap({ data, error }) {
  if (error) {
     
    console.error('[entities]', error);
    throw error;
  }
  return data;
}

function makeEntity(name) {
  const table = TABLES[name];
  if (!table) throw new Error(`Unknown entity: ${name}`);

  return {
    async list(orderBy = '-created_date', limit) {
      let q = supabase.from(table).select('*');
      q = applyOrder(q, orderBy);
      q = applyLimit(q, limit);
      return unwrap(await q);
    },

    async filter(criteria, orderBy = '-created_date', limit) {
      let q = supabase.from(table).select('*');
      q = applyFilter(q, criteria);
      q = applyOrder(q, orderBy);
      q = applyLimit(q, limit);
      return unwrap(await q);
    },

    async get(id) {
      return unwrap(await supabase.from(table).select('*').eq('id', id).single());
    },

    async create(payload) {
      return unwrap(await supabase.from(table).insert(payload).select().single());
    },

    async update(id, patch) {
      return unwrap(await supabase.from(table).update(patch).eq('id', id).select().single());
    },

    async delete(id) {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      return { id };
    },
  };
}

export const Cliente = makeEntity('Cliente');
export const Immobile = makeEntity('Immobile');
export const Contratto = makeEntity('Contratto');
export const Visita = makeEntity('Visita');
export const Attivita = makeEntity('Attivita');
export const Comunicazione = makeEntity('Comunicazione');
export const TemplatMessaggio = makeEntity('TemplatMessaggio');
export const Cartella = makeEntity('Cartella');
export const Progetto = makeEntity('Progetto');

export const entities = {
  Cliente,
  Immobile,
  Contratto,
  Visita,
  Attivita,
  Comunicazione,
  TemplatMessaggio,
  Cartella,
  Progetto,
};
