import http from 'node:http'
import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_DIR = path.join(__dirname, 'dist')
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data')
const DB_FILE = process.env.DB_FILE || path.join(DATA_DIR, 'db.json')
const PORT = Number(process.env.PORT || 3000)
const MAX_BODY = 1_000_000
const ROOM_CODE_LENGTH = 8
const ROOM_TTL_DEFAULT_HOURS = 24 * 7
const RATE_WINDOW_MS = 60_000
const RATE_LIMIT = 150
const rateBuckets = new Map()

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
}

const VOTING_MODES = new Set([
  'poll',
  'multi',
  'swipe',
  'ranked',
  'rating',
  'smart',
  'random',
  'wheel',
  'this-or-that',
  'schedule',
])
const CATEGORIES = new Set([
  'food',
  'movies',
  'travel',
  'activities',
  'games',
  'shopping',
  'dates',
  'schedule',
  'custom',
])

const now = () => new Date().toISOString()
const id = (bytes = 12) => crypto.randomBytes(bytes).toString('hex')
const roomCode = () =>
  crypto
    .randomBytes(5)
    .toString('base64url')
    .replace(/[-_]/g, '')
    .slice(0, ROOM_CODE_LENGTH)
    .toUpperCase()
const hash = (value) => crypto.createHash('sha256').update(value).digest('hex')
const cleanText = (value, max = 180) =>
  String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value)
const send = (res, status, payload, headers = {}) => {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...headers,
  })
  res.end(JSON.stringify(payload))
}
const fail = (res, status, message, code = 'BAD_REQUEST') =>
  send(res, status, { error: { code, message } })

async function ensureDb() {
  await fs.mkdir(DATA_DIR, { recursive: true })
  try {
    await fs.access(DB_FILE)
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify({ rooms: {} }, null, 2))
  }
}
async function readDb() {
  await ensureDb()
  try {
    const parsed = JSON.parse(await fs.readFile(DB_FILE, 'utf8'))
    return isObject(parsed) && isObject(parsed.rooms) ? parsed : { rooms: {} }
  } catch {
    const backup = `${DB_FILE}.corrupt-${Date.now()}`
    try {
      await fs.rename(DB_FILE, backup)
    } catch {}
    const fresh = { rooms: {} }
    await fs.writeFile(DB_FILE, JSON.stringify(fresh, null, 2))
    return fresh
  }
}
let writeQueue = Promise.resolve()
let mutationQueue = Promise.resolve()
async function writeDb(db) {
  writeQueue = writeQueue.then(async () => {
    await ensureDb()
    const temp = `${DB_FILE}.tmp`
    await fs.writeFile(temp, JSON.stringify(db, null, 2))
    await fs.rename(temp, DB_FILE)
  })
  return writeQueue
}
function mutateDb(fn) {
  const run = mutationQueue.then(async () => {
    const db = await readDb()
    const result = await fn(db)
    await writeDb(db)
    return result
  })
  mutationQueue = run.catch(() => {})
  return run
}

function publicOption(option) {
  return {
    id: option.id,
    title: option.title,
    description: option.description || '',
    imageUrl: option.imageUrl || '',
    metadata: option.metadata || {},
    status: option.status || 'active',
    createdBy: option.createdBy || '',
  }
}
function summarizeRoom(room, includeResults = false) {
  const participants = Object.values(room.participants || {}).map((p) => ({
    id: p.id,
    name: p.name,
    joinedAt: p.joinedAt,
  }))
  const base = {
    id: room.id,
    title: room.title,
    question: room.question,
    category: room.category,
    contentLanguage: room.contentLanguage,
    votingMode: room.votingMode,
    status: room.status,
    createdAt: room.createdAt,
    expiresAt: room.expiresAt,
    settings: room.settings,
    options: room.options.filter((o) => o.status === 'active').map(publicOption),
    pendingOptions: room.options.filter((o) => o.status === 'pending').length,
    pendingOptionItems: room.options.filter((o) => o.status === 'pending').map(publicOption),
    participants,
    participantCount: participants.length,
    voteCount: Object.keys(room.votes || {}).length,
  }
  if (includeResults) base.results = calculateResults(room)
  return base
}
function roomExpired(room) {
  return room.expiresAt && Date.parse(room.expiresAt) <= Date.now()
}
function assertOpen(room) {
  if (roomExpired(room)) {
    const e = new Error('This room has expired.')
    e.status = 410
    throw e
  }
  if (room.status !== 'open') {
    const e = new Error('Voting is closed for this room.')
    e.status = 409
    throw e
  }
}
function isHost(req, room) {
  const token = req.headers['x-host-token']
  return (
    typeof token === 'string' &&
    token.length >= 20 &&
    crypto.timingSafeEqual(Buffer.from(hash(token)), Buffer.from(room.hostTokenHash))
  )
}
function getVoteResults(room) {
  const options = room.options.filter((o) => o.status === 'active')
  const votes = Object.values(room.votes || {})
  const rows = options.map((o) => ({
    optionId: o.id,
    title: o.title,
    count: 0,
    score: 0,
    average: null,
  }))
  const rowMap = Object.fromEntries(rows.map((r) => [r.optionId, r]))
  for (const vote of votes) {
    const a = vote.answer || {}
    if (['poll', 'this-or-that'].includes(room.votingMode)) {
      if (rowMap[a.optionId]) rowMap[a.optionId].count += 1
    } else if (['multi', 'schedule'].includes(room.votingMode)) {
      for (const optionId of a.optionIds || []) if (rowMap[optionId]) rowMap[optionId].count += 1
    } else if (room.votingMode === 'swipe') {
      for (const optionId of a.likes || []) if (rowMap[optionId]) rowMap[optionId].count += 1
    } else if (room.votingMode === 'ranked') {
      ;(a.ranking || []).forEach((optionId, index) => {
        if (rowMap[optionId]) rowMap[optionId].score += Math.max(0, options.length - index - 1)
      })
    } else if (room.votingMode === 'rating') {
      for (const [optionId, score] of Object.entries(a.scores || {}))
        if (rowMap[optionId]) {
          rowMap[optionId].score += Number(score) || 0
          rowMap[optionId].count += 1
        }
    } else if (room.votingMode === 'smart') {
      const weights = { must: 100, like: 75, okay: 45, avoid: 0 }
      for (const [optionId, preference] of Object.entries(a.preferences || {}))
        if (rowMap[optionId] && weights[preference] !== undefined) {
          rowMap[optionId].score += weights[preference]
          rowMap[optionId].count += 1
        }
    }
  }
  for (const row of rows) {
    if (room.votingMode === 'rating' && row.count)
      row.average = Math.round((row.score / row.count) * 10) / 10
    if (room.votingMode === 'smart' && row.count) row.average = Math.round(row.score / row.count)
  }
  const mode = room.votingMode
  let ranked = [...rows]
  if (['poll', 'multi', 'swipe', 'this-or-that', 'schedule'].includes(mode))
    ranked.sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
  else if (mode === 'ranked')
    ranked.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
  else if (['rating', 'smart'].includes(mode))
    ranked.sort((a, b) => (b.average ?? -1) - (a.average ?? -1) || a.title.localeCompare(b.title))
  const draw = room.draw || null
  const results = {
    mode,
    totalParticipants: Object.keys(room.participants || {}).length,
    totalVotes: votes.length,
    rows: ranked,
    winner: draw
      ? draw.option
      : ranked[0] && (ranked[0].count || ranked[0].score || ranked[0].average !== null)
        ? ranked[0]
        : null,
    draw,
    closedAt: room.closedAt || null,
  }
  return results
}
function calculateResults(room) {
  if (['random', 'wheel'].includes(room.votingMode)) {
    return {
      mode: room.votingMode,
      totalParticipants: Object.keys(room.participants || {}).length,
      totalVotes: Object.keys(room.votes || {}).length,
      rows: [],
      winner: room.draw?.option || null,
      draw: room.draw || null,
      closedAt: room.closedAt || null,
    }
  }
  return getVoteResults(room)
}
function validateAnswer(room, answer) {
  const active = new Set(room.options.filter((o) => o.status === 'active').map((o) => o.id))
  const ensureOption = (optionId) => active.has(optionId)
  const mode = room.votingMode
  if (!isObject(answer)) return 'Vote answer is invalid.'
  if (['poll', 'this-or-that'].includes(mode))
    return ensureOption(answer.optionId) ? null : 'Choose one available option.'
  if (['multi', 'schedule'].includes(mode)) {
    if (
      !Array.isArray(answer.optionIds) ||
      answer.optionIds.length < 1 ||
      answer.optionIds.length > active.size ||
      new Set(answer.optionIds).size !== answer.optionIds.length ||
      answer.optionIds.some((x) => !ensureOption(x))
    )
      return 'Select at least one available option.'
    return null
  }
  if (mode === 'swipe') {
    if (
      !Array.isArray(answer.likes) ||
      new Set(answer.likes).size !== answer.likes.length ||
      answer.likes.some((x) => !ensureOption(x))
    )
      return 'Swipe answer is invalid.'
    return null
  }
  if (mode === 'ranked') {
    if (
      !Array.isArray(answer.ranking) ||
      answer.ranking.length !== active.size ||
      new Set(answer.ranking).size !== active.size ||
      answer.ranking.some((x) => !ensureOption(x))
    )
      return 'Rank every available option once.'
    return null
  }
  if (mode === 'rating') {
    if (!isObject(answer.scores) || Object.keys(answer.scores).length !== active.size)
      return 'Rate every available option.'
    for (const [key, val] of Object.entries(answer.scores))
      if (
        !ensureOption(key) ||
        !Number.isInteger(Number(val)) ||
        Number(val) < 1 ||
        Number(val) > 5
      )
        return 'Ratings must be between 1 and 5.'
    return null
  }
  if (mode === 'smart') {
    const allowed = new Set(['must', 'like', 'okay', 'avoid'])
    if (!isObject(answer.preferences) || Object.keys(answer.preferences).length !== active.size)
      return 'Set a preference for every option.'
    for (const [key, val] of Object.entries(answer.preferences))
      if (!ensureOption(key) || !allowed.has(val)) return 'One or more preferences are invalid.'
    return null
  }
  if (['random', 'wheel'].includes(mode)) return null
  return 'Unsupported voting mode.'
}

async function readBody(req) {
  let size = 0
  const chunks = []
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY) {
      const e = new Error('Request body is too large.')
      e.status = 413
      throw e
    }
    chunks.push(chunk)
  }
  if (!chunks.length) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    const e = new Error('Request body must be valid JSON.')
    e.status = 400
    throw e
  }
}
function rateLimit(req, res) {
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown')
    .toString()
    .split(',')[0]
    .trim()
  const entry = rateBuckets.get(ip) || { start: Date.now(), count: 0 }
  if (Date.now() - entry.start > RATE_WINDOW_MS) {
    entry.start = Date.now()
    entry.count = 0
  }
  entry.count += 1
  rateBuckets.set(ip, entry)
  if (entry.count > RATE_LIMIT) {
    fail(res, 429, 'Too many requests. Please try again shortly.', 'RATE_LIMITED')
    return false
  }
  return true
}

async function api(req, res, url) {
  if (!rateLimit(req, res)) return
  const parts = url.pathname.split('/').filter(Boolean)
  const method = req.method
  if (method === 'GET' && url.pathname === '/api/health')
    return send(res, 200, { ok: true, app: 'PickTogether', version: '1.0.0', time: now() })
  if (method === 'POST' && url.pathname === '/api/rooms') {
    const body = await readBody(req)
    const title = cleanText(body.title || body.question, 120)
    const question = cleanText(body.question || body.title, 240)
    if (!title || !question) return fail(res, 400, 'Add a question before creating a room.')
    const category = CATEGORIES.has(body.category) ? body.category : 'custom'
    const votingMode = VOTING_MODES.has(body.votingMode) ? body.votingMode : 'poll'
    const optsInput = Array.isArray(body.options) ? body.options : []
    const optionTitles = optsInput
      .map((o) => cleanText(typeof o === 'string' ? o : o.title, 120))
      .filter(Boolean)
      .slice(0, 40)
    if (!['random', 'wheel'].includes(votingMode) && optionTitles.length < 2)
      return fail(res, 400, 'Add at least two options.')
    if (votingMode === 'this-or-that' && optionTitles.length !== 2)
      return fail(res, 400, 'This or That requires exactly two options.')
    const settingsInput = isObject(body.settings) ? body.settings : {}
    const expiresHours = Math.max(
      1,
      Math.min(24 * 30, Number(settingsInput.expiresHours) || ROOM_TTL_DEFAULT_HOURS),
    )
    const hostToken = crypto.randomBytes(32).toString('base64url')
    const guestId = cleanText(body.guestId, 100) || id(16)
    const participantName = cleanText(body.hostName || 'Host', 36) || 'Host'
    const room = {
      id: '',
      title,
      question,
      category,
      contentLanguage: ['en', 'th', 'ja', 'ko', 'zh-CN', 'zh-TW', 'es'].includes(
        body.contentLanguage,
      )
        ? body.contentLanguage
        : 'en',
      votingMode,
      status: 'open',
      createdAt: now(),
      expiresAt: new Date(Date.now() + expiresHours * 3600_000).toISOString(),
      hostTokenHash: hash(hostToken),
      hostGuestId: guestId,
      settings: {
        optionsPolicy: ['host', 'everyone', 'approval'].includes(settingsInput.optionsPolicy)
          ? settingsInput.optionsPolicy
          : 'everyone',
        showResultsDuringVoting: Boolean(settingsInput.showResultsDuringVoting),
        allowChangeVote: settingsInput.allowChangeVote !== false,
        maxVotesPerPerson: 1,
      },
      options: optionTitles.map((value, index) => ({
        id: id(8),
        title: value,
        description: '',
        imageUrl: '',
        metadata: {},
        status: 'active',
        createdBy: guestId,
        createdAt: now(),
        order: index,
      })),
      participants: { [guestId]: { id: guestId, name: participantName, joinedAt: now() } },
      votes: {},
      draw: null,
    }
    await mutateDb((current) => {
      let idCode = roomCode()
      while (current.rooms[idCode]) idCode = roomCode()
      room.id = idCode
      current.rooms[idCode] = room
    })
    return send(res, 201, { room: summarizeRoom(room), hostToken, guestId })
  }
  if (parts[0] !== 'api' || parts[1] !== 'rooms' || !parts[2])
    return fail(res, 404, 'API endpoint not found.', 'NOT_FOUND')
  const roomId = parts[2].toUpperCase()
  const action = parts[3] || ''
  const db = await readDb()
  const room = db.rooms[roomId]
  if (!room) return fail(res, 404, 'This room could not be found.', 'ROOM_NOT_FOUND')
  if (roomExpired(room)) return fail(res, 410, 'This room has expired.', 'ROOM_EXPIRED')

  if (method === 'GET' && !action) {
    const reveal =
      room.status === 'closed' || room.settings.showResultsDuringVoting || Boolean(room.draw)
    return send(res, 200, { room: summarizeRoom(room, reveal) })
  }
  if (method === 'POST' && action === 'join') {
    const body = await readBody(req)
    const guestId = cleanText(body.guestId, 100)
    if (!guestId) return fail(res, 400, 'Guest session is missing. Refresh and try again.')
    const name = cleanText(body.name || 'Guest', 36) || 'Guest'
    await mutateDb((current) => {
      const target = current.rooms[roomId]
      target.participants[guestId] = target.participants[guestId] || {
        id: guestId,
        name,
        joinedAt: now(),
      }
      target.participants[guestId].name = name
    })
    const updated = (await readDb()).rooms[roomId]
    return send(res, 200, {
      room: summarizeRoom(
        updated,
        updated.status === 'closed' ||
          updated.settings.showResultsDuringVoting ||
          Boolean(updated.draw),
      ),
    })
  }
  if (method === 'POST' && action === 'options') {
    const body = await readBody(req)
    const guestId = cleanText(body.guestId, 100)
    const optionTitle = cleanText(body.title, 120)
    if (!optionTitle) return fail(res, 400, 'Option title is required.')
    if (room.status !== 'open') return fail(res, 409, 'This room is closed.')
    if (room.options.length >= 40)
      return fail(res, 400, 'This room has reached the 40-option limit.')
    const host = isHost(req, room)
    const isParticipant = Boolean(room.participants[guestId])
    if (!host && !isParticipant)
      return fail(res, 403, 'Join this room before adding an option.', 'FORBIDDEN')
    if (!host && room.settings.optionsPolicy === 'host')
      return fail(res, 403, 'Only the host can add options.', 'FORBIDDEN')
    const option = {
      id: id(8),
      title: optionTitle,
      description: cleanText(body.description, 240),
      imageUrl: '',
      metadata: {},
      status: !host && room.settings.optionsPolicy === 'approval' ? 'pending' : 'active',
      createdBy: guestId,
      createdAt: now(),
      order: room.options.length,
    }
    await mutateDb((current) => {
      current.rooms[roomId].options.push(option)
    })
    const updated = (await readDb()).rooms[roomId]
    return send(res, 201, {
      option: publicOption(option),
      room: summarizeRoom(
        updated,
        updated.status === 'closed' ||
          updated.settings.showResultsDuringVoting ||
          Boolean(updated.draw),
      ),
    })
  }
  if (method === 'POST' && action === 'vote') {
    const body = await readBody(req)
    const guestId = cleanText(body.guestId, 100)
    if (!guestId || !room.participants[guestId])
      return fail(res, 403, 'Join the room before voting.', 'FORBIDDEN')
    try {
      assertOpen(room)
    } catch (e) {
      return fail(res, e.status || 409, e.message, 'ROOM_CLOSED')
    }
    if (['random', 'wheel'].includes(room.votingMode))
      return fail(res, 400, 'Use the draw action for this room mode.')
    const validation = validateAnswer(room, body.answer)
    if (validation) return fail(res, 400, validation)
    if (room.votes[guestId] && room.settings.allowChangeVote === false)
      return fail(res, 409, 'You have already voted and vote changes are disabled.')
    await mutateDb((current) => {
      current.rooms[roomId].votes[guestId] = { guestId, answer: body.answer, submittedAt: now() }
    })
    const updated = (await readDb()).rooms[roomId]
    const reveal =
      updated.status === 'closed' ||
      updated.settings.showResultsDuringVoting ||
      Boolean(updated.draw)
    return send(res, 200, { room: summarizeRoom(updated, reveal), submitted: true })
  }
  if (method === 'POST' && action === 'draw') {
    if (!isHost(req, room)) return fail(res, 403, 'Only the host can run the draw.', 'FORBIDDEN')
    try {
      assertOpen(room)
    } catch (e) {
      return fail(res, e.status || 409, e.message, 'ROOM_CLOSED')
    }
    const options = room.options.filter((o) => o.status === 'active')
    if (!options.length) return fail(res, 400, 'Add an option before drawing.')
    const chosen = options[crypto.randomInt(options.length)]
    await mutateDb((current) => {
      current.rooms[roomId].draw = {
        option: { id: chosen.id, title: chosen.title },
        drawnAt: now(),
      }
    })
    const updated = (await readDb()).rooms[roomId]
    return send(res, 200, { room: summarizeRoom(updated, true) })
  }
  if (method === 'POST' && action === 'approve-option') {
    if (!isHost(req, room)) return fail(res, 403, 'Only the host can approve options.', 'FORBIDDEN')
    const body = await readBody(req)
    const optionId = cleanText(body.optionId, 100)
    const option = room.options.find((o) => o.id === optionId && o.status === 'pending')
    if (!option) return fail(res, 404, 'Pending option not found.')
    await mutateDb((current) => {
      const o = current.rooms[roomId].options.find((x) => x.id === optionId)
      o.status = 'active'
    })
    const updated = (await readDb()).rooms[roomId]
    return send(res, 200, {
      room: summarizeRoom(
        updated,
        updated.status === 'closed' ||
          updated.settings.showResultsDuringVoting ||
          Boolean(updated.draw),
      ),
    })
  }
  if (method === 'POST' && action === 'close') {
    if (!isHost(req, room)) return fail(res, 403, 'Only the host can close voting.', 'FORBIDDEN')
    if (room.status === 'closed') return send(res, 200, { room: summarizeRoom(room, true) })
    await mutateDb((current) => {
      current.rooms[roomId].status = 'closed'
      current.rooms[roomId].closedAt = now()
    })
    const updated = (await readDb()).rooms[roomId]
    return send(res, 200, { room: summarizeRoom(updated, true) })
  }
  if (method === 'GET' && action === 'results') {
    if (room.status !== 'closed' && !room.settings.showResultsDuringVoting && !room.draw)
      return fail(res, 403, 'Results will be available when voting closes.', 'RESULTS_HIDDEN')
    return send(res, 200, { results: calculateResults(room) })
  }
  if (method === 'DELETE' && !action) {
    if (!isHost(req, room))
      return fail(res, 403, 'Only the host can delete this room.', 'FORBIDDEN')
    await mutateDb((current) => {
      delete current.rooms[roomId]
    })
    return send(res, 200, { deleted: true })
  }
  return fail(res, 404, 'API endpoint not found.', 'NOT_FOUND')
}

async function serveStatic(req, res, url) {
  let pathname = decodeURIComponent(url.pathname)
  if (pathname === '/') pathname = '/index.html'
  const requested = path.normalize(path.join(PUBLIC_DIR, pathname))
  if (
    !requested.startsWith(PUBLIC_DIR + path.sep) &&
    requested !== path.join(PUBLIC_DIR, 'index.html')
  ) {
    res.writeHead(403)
    return res.end('Forbidden')
  }
  try {
    const stat = await fs.stat(requested)
    if (!stat.isFile()) throw new Error('Not a file')
    const data = await fs.readFile(requested)
    res.writeHead(200, {
      'content-type': MIME[path.extname(requested)] || 'application/octet-stream',
      'cache-control': path.extname(requested) === '.html' ? 'no-cache' : 'public, max-age=3600',
      'x-content-type-options': 'nosniff',
    })
    res.end(data)
  } catch {
    if (!path.extname(pathname) || pathname.endsWith('.html')) {
      const data = await fs.readFile(path.join(PUBLIC_DIR, 'index.html'))
      res.writeHead(200, { 'content-type': MIME['.html'], 'cache-control': 'no-cache' })
      res.end(data)
    } else {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
      res.end('Not found')
    }
  }
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
    try {
      if (url.pathname.startsWith('/api/')) await api(req, res, url)
      else if (['GET', 'HEAD'].includes(req.method)) await serveStatic(req, res, url)
      else fail(res, 405, 'Method not allowed.', 'METHOD_NOT_ALLOWED')
    } catch (error) {
      console.error(error)
      fail(
        res,
        error.status || 500,
        error.status ? error.message : 'Something went wrong. Please try again.',
        'SERVER_ERROR',
      )
    }
  })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createServer()
  server.listen(PORT, () => console.log(`\nPickTogether is running at http://localhost:${PORT}\n`))
  const shutdown = () => server.close(() => process.exit(0))
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}
