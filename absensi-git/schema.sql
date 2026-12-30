create table app_data (id int primary key, data jsonb not null default '{}', ver int not null default 0);
alter table app_data enable row level security;
insert into app_data (id) values (1);
