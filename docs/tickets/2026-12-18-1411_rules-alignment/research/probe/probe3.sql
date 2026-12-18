\pset footer off
select datlocprovider, datcollate, datctype from pg_database where datname = current_database();
create table t (title text, constraint chats_title_check check (title = btrim(title) and title <> ''),
  constraint chats_title_length_check check (char_length(title) <= 120));
create temp table tc(n int, label text, v text);
insert into tc values (1,'SQL NULL','null'),(2,'120 ASCII',quote_literal(repeat('a',120))),(3,'121 ASCII',quote_literal(repeat('a',121))),
 (4,'120 astral (240 UTF-16)',quote_literal(repeat(U&'\+01F600',120))),(5,'121 astral',quote_literal(repeat(U&'\+01F600',121)));
select n,label,try(format('insert into t values (%s)',v)) outcome from tc order by n;

create table m (text text, constraint b check (btrim(text) <> ''));
create table m2 (text text, constraint b check (text ~ '[^[:space:]]'));
create table m3 (text text, constraint b check (text ~ '[^\s]'));
create table m4 (text text, constraint b check (text ~ '[^ \t\n\v\f\r   -     　﻿]'));
create temp table mc(n int, label text, v text);
insert into mc values (1,'space',quote_literal(' ')),(2,'\n',quote_literal(E'\n')),(3,'\t',quote_literal(E'\t')),
 (4,'U+00A0',quote_literal(U&'\00A0')),(5,'U+3000',quote_literal(U&'\3000')),(6,'U+FEFF',quote_literal(U&'\FEFF')),
 (7,'U+2028',quote_literal(U&'\2028')),(8,'U+200B (JS: not ws)',quote_literal(U&'\200B')),(9,' a ',quote_literal(' a ')),
 (10,'U+202F',quote_literal(U&'\202F')),(11,'U+0085 (JS: not ws)',quote_literal(U&'\0085'));
select n,label,
 try(format('insert into m values (%s)',v)) "btrim(text) <> ''",
 try(format('insert into m2 values (%s)',v)) "~ [^[:space:]]",
 try(format('insert into m3 values (%s)',v)) "~ [^\s]",
 try(format('insert into m4 values (%s)',v)) "~ JS ws list"
from mc order by n;
