const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const INDEX_FILE = path.join(ROOT_DIR, 'index.html');
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

const MIME_TYPES = {
	'.html': 'text/html; charset=UTF-8',
	'.js': 'application/javascript; charset=UTF-8',
	'.css': 'text/css; charset=UTF-8',
	'.json': 'application/json; charset=UTF-8',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.gif': 'image/gif',
};

function sendFile(res, filePath, status = 200) {
	const ext = path.extname(filePath).toLowerCase();
	const contentType = MIME_TYPES[ext] || 'application/octet-stream';
	fs.readFile(filePath, (err, data) => {
		if (err) {
			res.writeHead(404, { 'Content-Type': 'text/plain; charset=UTF-8' });
			res.end('Not Found');
			return;
		}
		res.writeHead(status, { 'Content-Type': contentType });
		res.end(data);
	});
}

function safeJoin(base, target) {
	const targetPath = path.posix.normalize('/' + target.replace(/\\/g, '/'));
	return path.join(base, targetPath);
}

const server = http.createServer((req, res) => {
	try {
		const url = decodeURI(req.url || '/');
		if (url === '/favicon.ico') {
			res.writeHead(204);
			return res.end();
		}

		if (url.startsWith('/public/')) {
			const filePath = safeJoin(PUBLIC_DIR, url.substring('/public/'.length));
			return sendFile(res, filePath);
		}

		// Serve index.html for root or any SPA path
		return sendFile(res, INDEX_FILE);
	} catch (e) {
		res.writeHead(500, { 'Content-Type': 'text/plain; charset=UTF-8' });
		res.end('Internal Server Error');
	}
});

server.listen(PORT, () => {
	console.log(`Server listening on http://localhost:${PORT}`);
});
