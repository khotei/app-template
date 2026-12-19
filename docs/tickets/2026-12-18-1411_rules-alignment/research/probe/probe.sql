\pset footer off
create or replace function try(stmt text) returns text language plpgsql as $$
begin execute stmt; return 'accepted';
exception when check_violation then return 'refused';
when foreign_key_violation then return 'refused (fk)';
when others then return 'ERROR ' || sqlstate || ': ' || sqlerrm; end $$;

-- runs.usage forms
create table usage_a (u jsonb, constraint c check (u is null or (
  jsonb_typeof(u->'model') = 'string' and jsonb_typeof(u->'promptTokens') = 'number'
  and jsonb_typeof(u->'outputTokens') = 'number' and jsonb_typeof(u->'cacheReadTokens') = 'number'
  and jsonb_typeof(u->'cacheWriteTokens') = 'number')));
create table usage_b (u jsonb, constraint c check (u is null or (
  jsonb_path_exists(u, '$.model ? (@.type() == "string")')
  and jsonb_path_exists(u, '$.promptTokens ? (@.type() == "number" && @ == @.floor() && @ >= -9007199254740991 && @ <= 9007199254740991)')
  and jsonb_path_exists(u, '$.outputTokens ? (@.type() == "number" && @ == @.floor() && @ >= -9007199254740991 && @ <= 9007199254740991)')
  and jsonb_path_exists(u, '$.cacheReadTokens ? (@.type() == "number" && @ == @.floor() && @ >= -9007199254740991 && @ <= 9007199254740991)')
  and jsonb_path_exists(u, '$.cacheWriteTokens ? (@.type() == "number" && @ == @.floor() && @ >= -9007199254740991 && @ <= 9007199254740991)'))));
create table usage_c (u jsonb, constraint c check (u is null or u @? 'strict $ ? (@.type() == "object"
  && @.model.type() == "string"
  && @.promptTokens.type() == "number" && @.promptTokens == @.promptTokens.floor() && @.promptTokens >= -9007199254740991 && @.promptTokens <= 9007199254740991
  && @.outputTokens.type() == "number" && @.outputTokens == @.outputTokens.floor() && @.outputTokens >= -9007199254740991 && @.outputTokens <= 9007199254740991
  && @.cacheReadTokens.type() == "number" && @.cacheReadTokens == @.cacheReadTokens.floor() && @.cacheReadTokens >= -9007199254740991 && @.cacheReadTokens <= 9007199254740991
  && @.cacheWriteTokens.type() == "number" && @.cacheWriteTokens == @.cacheWriteTokens.floor() && @.cacheWriteTokens >= -9007199254740991 && @.cacheWriteTokens <= 9007199254740991)'));

create temp table cases(n int, label text, v text);
insert into cases values
 (1,'SQL NULL','null'),
 (2,'right','''{"model":"m","promptTokens":10,"outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0}'''),
 (3,'1.0 (JS parses as 1)','''{"model":"m","promptTokens":1.0,"outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0}'''),
 (4,'missing outputTokens','''{"model":"m","promptTokens":10,"cacheReadTokens":0,"cacheWriteTokens":0}'''),
 (5,'promptTokens "1"','''{"model":"m","promptTokens":"1","outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0}'''),
 (6,'promptTokens 1.5','''{"model":"m","promptTokens":1.5,"outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0}'''),
 (7,'promptTokens 1e400','''{"model":"m","promptTokens":1e400,"outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0}'''),
 (8,'promptTokens 2^53','''{"model":"m","promptTokens":9007199254740992,"outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0}'''),
 (9,'promptTokens null','''{"model":"m","promptTokens":null,"outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0}'''),
 (10,'model 1','''{"model":1,"promptTokens":10,"outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0}'''),
 (11,'extra key','''{"model":"m","promptTokens":10,"outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0,"x":1}'''),
 (12,'JSON null doc','''null'''),
 (13,'array of right obj','''[{"model":"m","promptTokens":10,"outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0}]'''),
 (14,'empty object','''{}'''),
 (15,'promptTokens [10]','''{"model":"m","promptTokens":[10],"outputTokens":2,"cacheReadTokens":0,"cacheWriteTokens":0}''');
select n, label,
  try(format('insert into usage_a values (%s::jsonb)', v)) as "A typeof",
  try(format('insert into usage_b values (%s::jsonb)', v)) as "B jsonb_path_exists lax",
  try(format('insert into usage_c values (%s::jsonb)', v)) as "C @? strict"
from cases order by n;
