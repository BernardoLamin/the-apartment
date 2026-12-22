create table partidas (
  id uuid primary key,
  jogador uuid not null,
  nick text not null default '' check (char_length(nick) <= 20),
  inicio timestamptz not null default now(),
  visto timestamptz not null default now(),
  etapa smallint not null default 0,
  sala text not null,
  segundos integer not null default 0,
  fome smallint not null, sanidade smallint not null, confianca smallint not null,
  escolhas jsonb not null default '{}',
  lembrancas smallint not null default 0,
  finais text[] not null default '{}',
  celular boolean not null default false,
  pulou boolean not null default false
);
create index partidas_inicio on partidas (inicio);
