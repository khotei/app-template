with u as (select id from users order by created_at desc limit 1),
chat as (insert into chats (user_id, title, created_at, updated_at) select id, 'Seeded 70', now(), now() from u returning id, user_id),
pair as (select n, now() - make_interval(secs => 100 - n) as at, uuidv7(make_interval(secs => 2 * n - 200)) as q, uuidv7(make_interval(secs => 2 * n - 199)) as a, chat.id as chat_id, chat.user_id from chat, generate_series(1, 35) n),
said as (insert into messages (id, chat_id, user_id, author, text, created_at)
  select q, chat_id, user_id, 'user'::message_author, 'Question ' || n, at from pair
  union all select a, chat_id, user_id, 'assistant', 'Reply ' || n, at from pair),
ran as (insert into runs (chat_id, user_id, user_message_id, assistant_message_id, status, usage, created_at, updated_at)
  select chat_id, user_id, q, a, 'completed', '{"model":"seed","promptTokens":1,"outputTokens":1,"cacheReadTokens":0,"cacheWriteTokens":0}', at, at from pair)
select id from chat;
