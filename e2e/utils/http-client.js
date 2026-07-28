/**
 * Lightweight HTTP Client for E2E Testing
 * Zero external dependencies (uses Node.js native http/https modules).
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

class HttpClient {
  constructor(baseUrl = 'http://localhost:8080') {
    this.baseUrl = baseUrl;
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
  }

  setBaseUrl(url) {
    this.baseUrl = url;
  }

  async request(method, path, options = {}) {
    const fullUrl = new URL(path, this.baseUrl);
    const isHttps = fullUrl.protocol === 'https:';
    const transport = isHttps ? https : http;

    const headers = { ...this.defaultHeaders, ...(options.headers || {}) };
    let body = options.body;

    if (body && typeof body === 'object' && !(body instanceof Buffer)) {
      body = JSON.stringify(body);
    }

    if (body) {
      headers['Content-Length'] = Buffer.byteLength(body);
    }

    const reqOptions = {
      hostname: fullUrl.hostname,
      port: fullUrl.port || (isHttps ? 443 : 80),
      path: fullUrl.pathname + fullUrl.search,
      method: method.toUpperCase(),
      headers: headers,
      timeout: options.timeout || 10000
    };

    return new Promise((resolve, reject) => {
      const req = transport.request(reqOptions, (res) => {
        let responseData = '';
        res.on('data', (chunk) => {
          responseData += chunk;
        });

        res.on('end', () => {
          let parsedData = responseData;
          if (responseData) {
            try {
              parsedData = JSON.parse(responseData);
            } catch (e) {
              // Keep as string if not valid JSON
            }
          }

          resolve({
            status: res.statusCode,
            statusText: res.statusMessage,
            headers: res.headers,
            data: parsedData,
            rawBody: responseData
          });
        });
      });

      req.on('error', (err) => {
        reject(err);
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error(`Request timed out after ${reqOptions.timeout}ms: ${method} ${path}`));
      });

      if (body) {
        req.write(body);
      }
      req.end();
    });
  }

  get(path, options = {}) {
    return this.request('GET', path, options);
  }

  post(path, body, options = {}) {
    return this.request('POST', path, { ...options, body });
  }

  put(path, body, options = {}) {
    return this.request('PUT', path, { ...options, body });
  }

  delete(path, options = {}) {
    return this.request('DELETE', path, options);
  }
}

module.exports = HttpClient;
