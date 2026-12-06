'use strict';

const crypto = require('crypto');

function timingSafeStringEqual(actual, expected) {
    const actualBuffer = Buffer.from(actual, 'utf8');
    const expectedBuffer = Buffer.from(expected, 'utf8');

    return actualBuffer.length === expectedBuffer.length &&
        crypto.timingSafeEqual(actualBuffer, expectedBuffer);
}

function unauthorized(res) {
    res.set('WWW-Authenticate', 'Basic realm="Coffee Supply Chain", charset="UTF-8"');
    res.set('Cache-Control', 'no-store');
    return res.status(401).send('Authentication required');
}

function sameOrigin(req) {
    if (req.get('sec-fetch-site') === 'cross-site') {
        return false;
    }

    const origin = req.get('origin');
    if (!origin) {
        return false;
    }

    try {
        return new URL(origin).host.toLowerCase() === req.get('host').toLowerCase();
    } catch (error) {
        return false;
    }
}

module.exports = function requireAppAuth(req, res, next) {
    const expectedUsername = process.env.COFFEE_APP_USERNAME;
    const expectedPassword = process.env.COFFEE_APP_PASSWORD;

    if (!expectedUsername || !expectedPassword) {
        res.set('Cache-Control', 'no-store');
        return res.status(503).send('Set COFFEE_APP_USERNAME and COFFEE_APP_PASSWORD before starting the app.');
    }

    const authorization = req.get('authorization') || '';
    const match = /^Basic +([A-Za-z0-9+/]+={0,2})$/i.exec(authorization);
    if (!match) {
        return unauthorized(res);
    }

    const decoded = Buffer.from(match[1], 'base64').toString('utf8');
    const separator = decoded.indexOf(':');
    if (separator < 0) {
        return unauthorized(res);
    }

    const usernameMatches = timingSafeStringEqual(decoded.slice(0, separator), expectedUsername);
    const passwordMatches = timingSafeStringEqual(decoded.slice(separator + 1), expectedPassword);
    if (!usernameMatches || !passwordMatches) {
        return unauthorized(res);
    }

    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !sameOrigin(req)) {
        res.set('Cache-Control', 'no-store');
        return res.status(403).send('Cross-origin request rejected');
    }

    return next();
};
