export const ENTER_SCRIPT = `
local ban_key, bucket_key, count_key, strikes_key, inflight_key, bans_key = KEYS[1], KEYS[2], KEYS[3], KEYS[4], KEYS[5], KEYS[6]
local identifier, request_id, rate_limited = ARGV[1], ARGV[2], ARGV[3] == '1'
local token_limit, tokens_per_second, concurrency_limit = tonumber(ARGV[4]), tonumber(ARGV[5]), tonumber(ARGV[6])
local inflight_ms, requests_per_minute, strike_reset_seconds = tonumber(ARGV[7]), tonumber(ARGV[8]), tonumber(ARGV[9])

local time = redis.call('TIME')
local now = tonumber(time[1]) * 1000 + math.floor(tonumber(time[2]) / 1000)

local ban_ttl = redis.call('PTTL', ban_key)
if ban_ttl > 0 then
  return { 'banned', tostring(now + ban_ttl), redis.call('GET', ban_key) or '1' }
end

local count = redis.call('INCR', count_key)
if count == 1 then
  redis.call('PEXPIRE', count_key, 60000)
end

if count >= requests_per_minute then
  local strike = redis.call('INCR', strikes_key)
  redis.call('EXPIRE', strikes_key, strike_reset_seconds)
  local durations = {}
  for value in string.gmatch(ARGV[10], '[^,]+') do
    table.insert(durations, tonumber(value))
  end
  local seconds = durations[math.min(strike, #durations)]
  redis.call('SET', ban_key, strike, 'EX', seconds)
  redis.call('DEL', count_key, bucket_key, inflight_key)
  redis.call('ZADD', bans_key, now + seconds * 1000, identifier)
  return { 'banned-now', tostring(now + seconds * 1000), tostring(strike), tostring(seconds) }
end

if not rate_limited then
  return { 'allowed', '0' }
end

redis.call('ZREMRANGEBYSCORE', inflight_key, '-inf', now)
if redis.call('ZCARD', inflight_key) >= concurrency_limit then
  return { 'busy' }
end

local refill_ms = math.ceil(token_limit * 1000 / tokens_per_second) * 2
local bucket = redis.call('HMGET', bucket_key, 'tokens', 'ts')
local tokens = tonumber(bucket[1]) or token_limit
local last = tonumber(bucket[2]) or now
tokens = math.min(token_limit, tokens + math.max(0, now - last) * tokens_per_second / 1000)

if tokens < 1 then
  redis.call('HSET', bucket_key, 'tokens', tostring(tokens), 'ts', tostring(now))
  redis.call('PEXPIRE', bucket_key, refill_ms)
  return { 'limited', tostring(math.ceil((1 - tokens) * 1000 / tokens_per_second)) }
end

redis.call('HSET', bucket_key, 'tokens', tostring(tokens - 1), 'ts', tostring(now))
redis.call('PEXPIRE', bucket_key, refill_ms)
redis.call('ZADD', inflight_key, now + inflight_ms, request_id)
redis.call('PEXPIRE', inflight_key, inflight_ms)
return { 'allowed', '1' }
`;
