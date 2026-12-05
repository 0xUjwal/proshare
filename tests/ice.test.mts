import assert from 'node:assert/strict'
import test from 'node:test'
import { fetchIceServers, meteredHost, validIceServers } from '../src/lib/ice.ts'
const turn = { urls: ['turn:relay.example:3478', 'turns:relay.example:443?transport=tcp'], username: 'temporary-user', credential: 'temporary-password' }

test('Metered app accepts a subdomain or dashboard hostname, rejects foreign hosts', () => {
  for (const value of [' my-app ', 'my-app.metered.live', 'https://my-app.metered.live/']) assert.equal(meteredHost(value), 'my-app.metered.live')
  for (const value of ['https://example.com', '../bad', 'my-app/path']) assert.equal(meteredHost(value), null)
})
test('TURN credentials include UDP and TLS fallback, and trim config', async () => {
  let called = false
  const result = await fetchIceServers({app:' my-app ', key:' key '}, async (url, options) => {
    called = true
    assert.equal(url, 'https://my-app.metered.live/api/v1/turn/credentials?apiKey=key')
    assert.equal(options?.cache, 'no-store')
    assert.ok(options?.signal)
    return new Response(JSON.stringify([turn]))
  })
  assert.ok(called)
  assert.equal(result.warning, null)
  assert.deepEqual(result.servers[1], turn)
})
test('credential endpoint takes precedence over client-side provider key', async () => {
  const result = await fetchIceServers({endpoint:'/api/turn', app:'ignored', key:'ignored'}, async url => {
    assert.equal(url, '/api/turn')
    return new Response(JSON.stringify([turn]))
  })
  assert.equal(result.warning, null)
})
test('missing config warns without making a request', async () => {
  const result = await fetchIceServers({}, async () => { throw Error('must not fetch') })
  assert.match(result.warning!, /not configured/)
  assert.equal(result.servers.length, 1)
})
test('invalid payload, HTTP errors and network errors warn and preserve direct fallback', async () => {
  for (const request of [
    async () => new Response('denied', {status:401}),
    async () => new Response(JSON.stringify([{urls:'turn:relay.example'}])),
    async () => new Response('invalid json'),
    async () => { throw Error('network') },
  ]) {
    const result = await fetchIceServers({app:'my-app',key:'key'}, request)
    assert.match(result.warning!, /Trying a direct connection/)
    assert.equal(result.servers.length, 1)
  }
})
test('invalid ICE records are excluded', () => {
  assert.deepEqual(validIceServers([null, {}, {urls:'https://bad'}, {urls:'turn:bad', username:'x'}, turn]), [turn])
})
