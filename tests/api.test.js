import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const port = 3400 + Math.floor(Math.random() * 1000)
const base = `http://127.0.0.1:${port}`
const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'picktogether-test-'))
let child

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`${base}/api/health`)
      if (r.ok) return
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  throw new Error('Test server did not start')
}
async function request(url, options = {}) {
  const response = await fetch(`${base}${url}`, {
    ...options,
    headers: { 'content-type': 'application/json', ...(options.headers || {}) },
    body: options.body ? JSON.stringify(options.body) : undefined,
  })
  const data = await response.json()
  return { response, data }
}

test('complete no-login room flow: create, join, vote, results, close', async (t) => {
  child = spawn(process.execPath, ['server.js'], {
    cwd: path.resolve(new URL('..', import.meta.url).pathname),
    env: { ...process.env, PORT: String(port), DATA_DIR: tempDir },
    stdio: 'ignore',
  })
  t.after(async () => {
    child?.kill('SIGTERM')
    await new Promise((resolve) => child?.once('exit', resolve))
    await fs.rm(tempDir, { recursive: true, force: true })
  })
  await waitForServer()

  const health = await request('/api/health')
  assert.equal(health.data.ok, true)

  const created = await request('/api/rooms', {
    method: 'POST',
    body: {
      question: 'Where should we eat?',
      title: 'Where should we eat?',
      category: 'food',
      votingMode: 'poll',
      options: ['Thai food', 'Pizza'],
      guestId: 'host-guest-1',
      hostName: 'Host',
      contentLanguage: 'en',
      settings: {
        optionsPolicy: 'everyone',
        showResultsDuringVoting: true,
        allowChangeVote: true,
        expiresHours: 24,
      },
    },
  })
  assert.equal(created.response.status, 201)
  const roomId = created.data.room.id
  const hostToken = created.data.hostToken
  assert.equal(created.data.room.options.length, 2)

  const join = await request(`/api/rooms/${roomId}/join`, {
    method: 'POST',
    body: { guestId: 'guest-2', name: 'Sam' },
  })
  assert.equal(join.response.status, 200)
  assert.equal(join.data.room.participantCount, 2)

  const vote = await request(`/api/rooms/${roomId}/vote`, {
    method: 'POST',
    body: { guestId: 'guest-2', answer: { optionId: created.data.room.options[0].id } },
  })
  assert.equal(vote.response.status, 200)
  assert.equal(vote.data.room.voteCount, 1)
  assert.equal(vote.data.room.results.rows[0].count, 1)

  const close = await request(`/api/rooms/${roomId}/close`, {
    method: 'POST',
    headers: { 'x-host-token': hostToken },
    body: {},
  })
  assert.equal(close.response.status, 200)
  assert.equal(close.data.room.status, 'closed')
  assert.equal(close.data.room.results.totalVotes, 1)

  const results = await request(`/api/rooms/${roomId}/results`)
  assert.equal(results.response.status, 200)
  assert.equal(results.data.results.rows[0].count, 1)

  const modes = [
    ['multi', (ids) => ({ optionIds: [ids[0]] })],
    ['swipe', (ids) => ({ likes: [ids[1]] })],
    ['ranked', (ids) => ({ ranking: ids })],
    ['rating', (ids) => ({ scores: { [ids[0]]: 5, [ids[1]]: 3 } })],
    ['smart', (ids) => ({ preferences: { [ids[0]]: 'must', [ids[1]]: 'avoid' } })],
    ['schedule', (ids) => ({ optionIds: [ids[0], ids[1]] })],
    ['this-or-that', (ids) => ({ optionId: ids[1] })],
  ]
  for (const [mode, answerFor] of modes) {
    const room = await request('/api/rooms', {
      method: 'POST',
      body: {
        question: `Smoke test ${mode}`,
        title: `Smoke test ${mode}`,
        category: 'custom',
        votingMode: mode,
        options: ['Option A', 'Option B'],
        guestId: `host-${mode}`,
        hostName: 'Host',
        contentLanguage: 'en',
        settings: {
          optionsPolicy: 'everyone',
          showResultsDuringVoting: true,
          allowChangeVote: true,
          expiresHours: 24,
        },
      },
    })
    assert.equal(room.response.status, 201, `create ${mode}`)
    const ids = room.data.room.options.map((o) => o.id)
    const joined = await request(`/api/rooms/${room.data.room.id}/join`, {
      method: 'POST',
      body: { guestId: `guest-${mode}`, name: 'Guest' },
    })
    assert.equal(joined.response.status, 200, `join ${mode}`)
    const submitted = await request(`/api/rooms/${room.data.room.id}/vote`, {
      method: 'POST',
      body: { guestId: `guest-${mode}`, answer: answerFor(ids) },
    })
    assert.equal(submitted.response.status, 200, `vote ${mode}: ${JSON.stringify(submitted.data)}`)
    if (mode === 'multi') {
      const duplicate = await request(`/api/rooms/${room.data.room.id}/vote`, {
        method: 'POST',
        body: { guestId: `guest-${mode}`, answer: { optionIds: [ids[0], ids[0]] } },
      })
      assert.equal(duplicate.response.status, 400)
    }
  }
  for (const mode of ['random', 'wheel']) {
    const room = await request('/api/rooms', {
      method: 'POST',
      body: {
        question: `Smoke test ${mode}`,
        title: `Smoke test ${mode}`,
        category: 'custom',
        votingMode: mode,
        options: ['Option A', 'Option B'],
        guestId: `host-${mode}`,
        hostName: 'Host',
        contentLanguage: 'en',
        settings: { expiresHours: 24 },
      },
    })
    assert.equal(room.response.status, 201)
    const draw = await request(`/api/rooms/${room.data.room.id}/draw`, {
      method: 'POST',
      headers: { 'x-host-token': room.data.hostToken },
      body: {},
    })
    assert.equal(draw.response.status, 200, `draw ${mode}`)
    assert.ok(draw.data.room.results.winner)
  }

  const invalidMulti = await request(`/api/rooms/${roomId}/vote`, {
    method: 'POST',
    body: {
      guestId: 'guest-2',
      answer: { optionIds: [created.data.room.options[0].id, created.data.room.options[0].id] },
    },
  })
  assert.equal(invalidMulti.response.status, 409)
  const homepage = await fetch(`${base}/`)
  assert.equal(homepage.status, 200)
  assert.match(await homepage.text(), /PickTogether/)
})
