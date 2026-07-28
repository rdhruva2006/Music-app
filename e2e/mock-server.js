/**
 * Standalone Mock Server for E2E Testing Baseline
 * Implements exact REST contracts specified in PROJECT.md
 */

const http = require('http');
const { URL } = require('url');

class MockServer {
  constructor(port = 8089) {
    this.port = port;
    this.server = null;
    this.users = new Map(); // email -> { id, email, password }
    this.songs = new Map(); // songId -> { id, userId, ...songFields }
    this.userIdCounter = 1;
    this.songIdCounter = 1;
    this.tokens = new Map(); // token -> userId
  }

  generateToken(userId) {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(JSON.stringify({ sub: userId, exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url');
    const signature = Buffer.from(`sig_${userId}_${Date.now()}`).toString('base64url');
    const token = `${header}.${payload}.${signature}`;
    this.tokens.set(token, userId);
    return token;
  }

  getUserIdFromAuthHeader(req) {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    const token = authHeader.substring(7).trim();
    if (!token || token === 'invalid_token' || token === 'expired_token') {
      return null;
    }
    return this.tokens.get(token) || null;
  }

  start() {
    return new Promise((resolve, reject) => {
      this.server = http.createServer((req, res) => {
        const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        const path = reqUrl.pathname;
        const method = req.method.toUpperCase();

        let bodyStr = '';
        req.on('data', chunk => { bodyStr += chunk; });
        req.on('end', () => {
          let body = {};
          if (bodyStr) {
            try { body = JSON.parse(bodyStr); } catch (e) {}
          }

          const sendJson = (status, data) => {
            res.writeHead(status, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(data));
          };

          const sendNoContent = () => {
            res.writeHead(204);
            res.end();
          };

          // Routing logic
          try {
            // 1. AUTH ENDPOINTS
            if (method === 'POST' && path === '/api/auth/register') {
              if (!body.email || !body.password) {
                return sendJson(400, { error: 'Validation failed: Email and password are required' });
              }
              if (!body.email.includes('@')) {
                return sendJson(400, { error: 'Validation failed: Invalid email format' });
              }
              if (body.password.length < 6) {
                return sendJson(400, { error: 'Validation failed: Password must be at least 6 characters' });
              }
              const normalizedEmail = body.email.toLowerCase();
              if (this.users.has(normalizedEmail)) {
                return sendJson(400, { error: 'User already exists' });
              }

              const user = { id: this.userIdCounter++, email: normalizedEmail, password: body.password };
              this.users.set(normalizedEmail, user);
              const token = this.generateToken(user.id);
              return sendJson(201, { token, user: { id: user.id, email: user.email } });
            }

            if (method === 'POST' && path === '/api/auth/login') {
              if (!body.email || !body.password) {
                return sendJson(400, { error: 'Email and password are required' });
              }
              const normalizedEmail = body.email.toLowerCase();
              const user = this.users.get(normalizedEmail);
              if (!user || user.password !== body.password) {
                return sendJson(401, { error: 'Invalid credentials' });
              }
              const token = this.generateToken(user.id);
              return sendJson(200, { token, user: { id: user.id, email: user.email } });
            }

            // 2. CATALOG SEARCH ENDPOINT
            if (method === 'GET' && path === '/api/catalog/search') {
              const query = reqUrl.searchParams.get('query');
              if (query === null) {
                return sendJson(400, { error: 'Query parameter is required' });
              }
              if (query.trim() === '') {
                return sendJson(400, { error: 'Query parameter cannot be empty' });
              }
              if (query.includes('qwerty12345zxysdf')) {
                return sendJson(200, []);
              }

              // Mock iTunes search results
              const sampleResults = [
                {
                  appleCatalogId: 101,
                  title: `${query} Hit Song 1`,
                  artistName: 'Popular Artist',
                  genre: 'Pop',
                  releaseDate: '2022-05-15',
                  artworkUrl: 'https://example.com/art1.jpg',
                  durationMs: 210000,
                  trackCount: 10
                },
                {
                  appleCatalogId: 102,
                  title: `${query} Classic Anthem`,
                  artistName: 'Legendary Band',
                  genre: 'Rock',
                  releaseDate: '1995-11-20',
                  artworkUrl: 'https://example.com/art2.jpg',
                  durationMs: 245000,
                  trackCount: 12
                }
              ];
              return sendJson(200, sampleResults);
            }

            // 3. LIBRARY ENDPOINTS (JWT Required)
            if (path.startsWith('/api/library')) {
              const userId = this.getUserIdFromAuthHeader(req);
              if (!userId) {
                return sendJson(401, { error: 'Unauthorized: Invalid or missing token' });
              }

              // POST /api/library
              if (method === 'POST' && path === '/api/library') {
                if (!body.title || !body.artistName || body.appleCatalogId === undefined) {
                  return sendJson(400, { error: 'Missing required song fields' });
                }
                const newSong = {
                  id: this.songIdCounter++,
                  userId: userId,
                  appleCatalogId: body.appleCatalogId,
                  title: body.title,
                  artistName: body.artistName,
                  genre: body.genre || 'Unknown',
                  releaseDate: body.releaseDate || '2023-01-01',
                  artworkUrl: body.artworkUrl || '',
                  durationMs: body.durationMs || 180000,
                  userRating: body.userRating !== undefined ? body.userRating : 5,
                  userNotes: body.userNotes || '',
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString()
                };
                this.songs.set(newSong.id, newSong);
                return sendJson(201, newSong);
              }

              // GET /api/library
              if (method === 'GET' && path === '/api/library') {
                const userSongs = Array.from(this.songs.values()).filter(s => s.userId === userId);
                return sendJson(200, userSongs);
              }

              // PUT /api/library/{id}
              const putMatch = path.match(/^\/api\/library\/(\d+)$/);
              if (method === 'PUT' && putMatch) {
                const songId = parseInt(putMatch[1], 10);
                const song = this.songs.get(songId);
                if (!song) {
                  return sendJson(404, { error: 'Song not found' });
                }
                if (song.userId !== userId) {
                  return sendJson(403, { error: 'Forbidden: Access denied to another user resource' });
                }
                if (body.userRating !== undefined && (body.userRating < 1 || body.userRating > 5)) {
                  return sendJson(400, { error: 'User rating must be between 1 and 5' });
                }

                if (body.userRating !== undefined) song.userRating = body.userRating;
                if (body.userNotes !== undefined) song.userNotes = body.userNotes;
                song.updatedAt = new Date().toISOString();
                this.songs.set(songId, song);
                return sendJson(200, song);
              }

              // DELETE /api/library/{id}
              const deleteMatch = path.match(/^\/api\/library\/(\d+)$/);
              if (method === 'DELETE' && deleteMatch) {
                const songId = parseInt(deleteMatch[1], 10);
                const song = this.songs.get(songId);
                if (!song) {
                  return sendJson(404, { error: 'Song not found' });
                }
                if (song.userId !== userId) {
                  return sendJson(403, { error: 'Forbidden: Access denied to another user resource' });
                }
                this.songs.delete(songId);
                return sendNoContent();
              }

              return sendJson(404, { error: 'Endpoint not found' });
            }

            // 4. RECOMMENDATIONS ENDPOINT (JWT Required)
            if (method === 'GET' && path === '/api/recommendations') {
              const userId = this.getUserIdFromAuthHeader(req);
              if (!userId) {
                return sendJson(401, { error: 'Unauthorized: Invalid or missing token' });
              }

              const userSongs = Array.from(this.songs.values()).filter(s => s.userId === userId);
              let recommendations = [];
              if (userSongs.length === 0) {
                recommendations = [
                  {
                    title: 'Bohemian Rhapsody',
                    artistName: 'Queen',
                    genre: 'Rock',
                    rationale: 'Top rated rock classic for new listeners.'
                  },
                  {
                    title: 'Blinding Lights',
                    artistName: 'The Weeknd',
                    genre: 'Synthpop',
                    rationale: 'Popular trending modern pop track.'
                  }
                ];
              } else {
                const genres = Array.from(new Set(userSongs.map(s => s.genre)));
                recommendations = genres.map(g => ({
                  title: `Recommended ${g} Track`,
                  artistName: `Featured ${g} Artist`,
                  genre: g,
                  rationale: `Based on your high engagement with ${g} songs in your library.`
                }));
              }

              return sendJson(200, { recommendations });
            }

            return sendJson(404, { error: 'Route not found' });
          } catch (err) {
            return sendJson(500, { error: 'Internal Server Error', message: err.message });
          }
        });
      });

      this.server.listen(this.port, () => {
        resolve(`http://localhost:${this.port}`);
      });

      this.server.on('error', (err) => {
        reject(err);
      });
    });
  }

  stop() {
    return new Promise((resolve) => {
      if (this.server) {
        this.server.close(() => resolve());
      } else {
        resolve();
      }
    });
  }
}

module.exports = MockServer;
