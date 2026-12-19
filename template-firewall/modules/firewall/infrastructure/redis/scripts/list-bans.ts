export const LIST_BANS_SCRIPT = `
local bans_key = KEYS[1]
local ban_prefix = string.sub(bans_key, 1, #bans_key - 4) .. 'ban:'
local offset, count = tonumber(ARGV[1]), tonumber(ARGV[2])
local time = redis.call('TIME')
local now = tonumber(time[1]) * 1000 + math.floor(tonumber(time[2]) / 1000)
redis.call('ZREMRANGEBYSCORE', bans_key, '-inf', now)
local result = { tostring(redis.call('ZCARD', bans_key)) }
local rows = redis.call('ZRANGE', bans_key, offset, offset + count - 1, 'WITHSCORES')
for index = 1, #rows, 2 do
  local identifier = rows[index]
  table.insert(result, identifier)
  table.insert(result, rows[index + 1])
  table.insert(result, redis.call('GET', ban_prefix .. identifier) or '1')
end
return result
`;
