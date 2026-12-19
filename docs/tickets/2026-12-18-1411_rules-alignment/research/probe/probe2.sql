\pset footer off
create table f_bstrict (f jsonb, constraint c check (f is null or jsonb_path_exists(f, 'strict $.cause ? (@.type() == "string")')));
create table f_bsilent (f jsonb, constraint c check (f is null or jsonb_path_exists(f, 'strict $.cause ? (@.type() == "string")', '{}', true)));
create table f_c (f jsonb, constraint c check (f is null or f @? 'strict $ ? (@.type() == "object" && @.cause.type() == "string")'));
create table f_d (f jsonb, constraint c check (f is null or (jsonb_typeof(f) = 'object' and coalesce(jsonb_typeof(f->'cause') = 'string', false))));
create temp table fc(n int, label text, v text);
insert into fc values (1,'SQL NULL','null'),(2,'right','''{"cause":"boom"}'''),(3,'missing','''{}'''),
 (4,'cause 1','''{"cause":1}'''),(5,'cause null','''{"cause":null}'''),(6,'extra key','''{"cause":"b","x":1}'''),
 (7,'JSON null doc','''null'''),(8,'array of right','''[{"cause":"b"}]'''),(9,'cause ["b"]','''{"cause":["b"]}'''),(10,'string doc','''"boom"''');
select n,label,
 try(format('insert into f_bstrict values (%s::jsonb)',v)) "B strict, not silent",
 try(format('insert into f_bsilent values (%s::jsonb)',v)) "B strict, silent",
 try(format('insert into f_c values (%s::jsonb)',v)) "C @? strict",
 try(format('insert into f_d values (%s::jsonb)',v)) "D typeof+coalesce"
from fc order by n;

-- chats.context
create table ctx (c jsonb, constraint c check (c is null or c @? 'strict $ ? (@.type() == "object" && @.compacted.type() == "string" && @.headMessageId like_regex "^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|[fF]{8}-[fF]{4}-[fF]{4}-[fF]{4}-[fF]{12})$")'));
create temp table cc(n int, label text, v text);
insert into cc values (1,'SQL NULL','null'),
 (2,'right v7','''{"compacted":"s","headMessageId":"019b2c3d-4e5f-7a1b-8c2d-3e4f5a6b7c8d"}'''),
 (3,'upper-case uuid','''{"compacted":"s","headMessageId":"019B2C3D-4E5F-7A1B-8C2D-3E4F5A6B7C8D"}'''),
 (4,'nil uuid','''{"compacted":"s","headMessageId":"00000000-0000-0000-0000-000000000000"}'''),
 (5,'max uuid','''{"compacted":"s","headMessageId":"FFFFFFFF-ffff-FFFF-ffff-FFFFFFFFFFFF"}'''),
 (6,'version 9','''{"compacted":"s","headMessageId":"019b2c3d-4e5f-9a1b-8c2d-3e4f5a6b7c8d"}'''),
 (7,'variant c','''{"compacted":"s","headMessageId":"019b2c3d-4e5f-7a1b-cc2d-3e4f5a6b7c8d"}'''),
 (8,'no dashes','''{"compacted":"s","headMessageId":"019b2c3d4e5f7a1b8c2d3e4f5a6b7c8d"}'''),
 (9,'trailing \n','''{"compacted":"s","headMessageId":"019b2c3d-4e5f-7a1b-8c2d-3e4f5a6b7c8d\n"}'''),
 (10,'headMessageId 1','''{"compacted":"s","headMessageId":1}'''),
 (11,'missing compacted','''{"headMessageId":"019b2c3d-4e5f-7a1b-8c2d-3e4f5a6b7c8d"}'''),
 (12,'missing head','''{"compacted":"s"}'''),
 (13,'head null','''{"compacted":"s","headMessageId":null}'''),
 (14,'compacted 1','''{"compacted":1,"headMessageId":"019b2c3d-4e5f-7a1b-8c2d-3e4f5a6b7c8d"}'''),
 (15,'extra key','''{"compacted":"s","headMessageId":"019b2c3d-4e5f-7a1b-8c2d-3e4f5a6b7c8d","x":1}'''),
 (16,'JSON null doc','''null'''),
 (17,'array of right','''[{"compacted":"s","headMessageId":"019b2c3d-4e5f-7a1b-8c2d-3e4f5a6b7c8d"}]'''),
 (18,'head ["uuid"]','''{"compacted":"s","headMessageId":["019b2c3d-4e5f-7a1b-8c2d-3e4f5a6b7c8d"]}''');
select n,label,try(format('insert into ctx values (%s::jsonb)',v)) "C @? strict" from cc order by n;
select n,label, v::jsonb->>'headMessageId' as id, try(format('insert into ctx values (%s::jsonb)',v)) from cc where n=9;
