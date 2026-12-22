-- PostgreSQL. Data for editorial review only. No public grants or web API.
create schema if not exists catalog;
create table if not exists catalog.brands (
  id text primary key,
  name text not null,
  focus text not null,
  channel text not null,
  url text not null
);
create table if not exists catalog.models (
  id text primary key,
  brand_id text not null references catalog.brands,
  name text not null,
  unique (brand_id, name)
);
create table if not exists catalog.variants (
  id text primary key,
  model_id text not null references catalog.models,
  name text not null,
  sku text,
  gtin text check (gtin ~ '^([0-9]{8}|[0-9]{12,14})$'),
  unique(model_id, sku)
);
-- One version per source and day. Facts within a row share provenance.
create table if not exists catalog.observations (
  id text primary key,
  variant_id text not null references catalog.variants,
  source_url text not null check (source_url like 'https://%'),
  source_kind text not null check (source_kind in ('manufacturer','retailer')),
  observed_on date not null,
  status text not null check (status in ('listed','discontinued','unknown')),
  category text not null,
  width_mm numeric check (width_mm > 0),
  height_mm numeric check (height_mm > 0),
  depth_mm numeric check (depth_mm > 0),
  weight_kg numeric check (weight_kg > 0),
  power_kw numeric check (power_kw > 0),
  power_kind text check (power_kind in ('nominal','unspecified')),
  efficiency_pct numeric check (efficiency_pct > 0 and efficiency_pct <= 100),
  log_length_cm numeric check (log_length_cm > 0),
  outlet text,
  energy_class text,
  glazing text,
  colors text,
  raw_specs jsonb not null,
  issues text[] not null default '{}',
  unique (variant_id, source_url, observed_on),
  check ((power_kw is null) = (power_kind is null))
);
create table if not exists catalog.configurations (
  observation_id text references catalog.observations,
  source_id text,
  attributes jsonb not null,
  primary key (observation_id, source_id)
);
create table if not exists catalog.prices (
  observation_id text references catalog.observations,
  offer_url text check (offer_url like 'https://%'),
  price_sek numeric(12,2) not null check (price_sek > 0),
  primary key (observation_id, offer_url)
);
create table if not exists catalog.resources (
  observation_id text references catalog.observations,
  url text check (url like 'https://%'),
  kind text not null check (kind in ('pdf','product','image')),
  primary key (observation_id, url)
);
create index if not exists observation_history on catalog.observations (variant_id, observed_on desc);
create table if not exists catalog.ovens (
  observation_id text primary key references catalog.observations on delete cascade,
  width_mm numeric not null check (width_mm > 0),
  height_mm numeric not null check (height_mm > 0),
  depth_mm numeric not null check (depth_mm > 0)
);
create or replace view catalog.latest as
select distinct on (o.variant_id)
  b.name brand, m.id model_id, m.name model, v.name variant, v.sku, o.*,
  (select min(price_sek) from catalog.prices where observation_id=o.id) from_sek,
  (select count(*)::int from catalog.configurations where observation_id=o.id) configurations,
  array(select url from catalog.resources where observation_id=o.id and kind='pdf' order by url) documents,
  oven.width_mm oven_width_mm, oven.height_mm oven_height_mm, oven.depth_mm oven_depth_mm
from catalog.observations o
left join catalog.ovens oven on oven.observation_id=o.id
join catalog.variants v on v.id=o.variant_id
join catalog.models m on m.id=v.model_id
join catalog.brands b on b.id=m.brand_id
order by o.variant_id, o.observed_on desc, (o.source_kind='manufacturer') desc, o.id;


-- Image permissions and curation are scoped to one product observation.
create table if not exists catalog.media (
  observation_id text not null references catalog.observations on delete cascade,
  slug text not null,
  kind text not null check (kind in ('illustration','source')),
  source_url text check (source_url like 'https://%'),
  source_date date,
  rights text not null check (rights in ('generated','display-only','pending')),
  evidence text,
  review text not null check (review in ('approved','pending')),
  src text check (src like '/images/%'),
  alt text,
  position int not null,
  details jsonb,
  check (review='pending' or (src is not null and alt is not null and evidence is not null and rights<>'pending')),
  check ((kind='illustration' and rights='generated' and source_url is null and details is not null) or
         (kind='source' and rights<>'generated' and source_url is not null and source_date is not null))
);
create unique index if not exists media_per_observation on catalog.media(observation_id,coalesce(source_url,src));
