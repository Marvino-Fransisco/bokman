export const UNBAN_SCRIPT = `
local removed = redis.call('ZREM', KEYS[3], ARGV[1])
local deleted = redis.call('DEL', KEYS[1], KEYS[2])
if removed > 0 or deleted > 0 then
  return 1
end
return 0
`;
