\pset footer off
create table chats (id uuid primary key);
create table messages (id uuid primary key, chat_id uuid not null references chats(id) on delete cascade,
  constraint messages_id_chat_id_unique unique (id, chat_id));
create table runs (id serial primary key, chat_id uuid not null references chats(id) on delete cascade,
  status text not null, assistant_message_id uuid,
  constraint runs_assistant_message_id_check check ((status = 'done') = (assistant_message_id is not null)),
  constraint runs_assistant_message_id_chat_id_fk foreign key (assistant_message_id, chat_id)
    references messages (id, chat_id) on delete cascade);
insert into chats values ('00000000-0000-7000-8000-00000000000a'),('00000000-0000-7000-8000-00000000000b');
insert into messages values ('00000000-0000-7000-8000-0000000000a1','00000000-0000-7000-8000-00000000000a'),
  ('00000000-0000-7000-8000-0000000000b1','00000000-0000-7000-8000-00000000000b');
select 'null id' c, try($$insert into runs (chat_id,status,assistant_message_id) values ('00000000-0000-7000-8000-00000000000a','queued',null)$$)
union all select 'own chat''s message', try($$insert into runs (chat_id,status,assistant_message_id) values ('00000000-0000-7000-8000-00000000000a','done','00000000-0000-7000-8000-0000000000a1')$$)
union all select 'other chat''s message', try($$insert into runs (chat_id,status,assistant_message_id) values ('00000000-0000-7000-8000-00000000000a','done','00000000-0000-7000-8000-0000000000b1')$$)
union all select 'missing message', try($$insert into runs (chat_id,status,assistant_message_id) values ('00000000-0000-7000-8000-00000000000a','done','00000000-0000-7000-8000-0000000000ff')$$);
select id, status, assistant_message_id from runs order by id;
delete from messages where id = '00000000-0000-7000-8000-0000000000a1';
select 'after deleting a1' as step, id, status, assistant_message_id from runs order by id;
-- SET NULL variant, for comparison
alter table runs drop constraint runs_assistant_message_id_chat_id_fk;
alter table runs add constraint runs_assistant_message_id_chat_id_fk foreign key (assistant_message_id, chat_id)
    references messages (id, chat_id) on delete set null (assistant_message_id);
insert into messages values ('00000000-0000-7000-8000-0000000000a2','00000000-0000-7000-8000-00000000000a');
insert into runs (chat_id,status,assistant_message_id) values ('00000000-0000-7000-8000-00000000000a','done','00000000-0000-7000-8000-0000000000a2');
select 'delete a2 under SET NULL' c, try($$delete from messages where id = '00000000-0000-7000-8000-0000000000a2'$$);
