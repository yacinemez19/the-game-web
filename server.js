import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { handler } from './build/handler.js';
import { setupSocketHandlers } from './build/server/lib/server/socketHandler.js';

const app = express();
const server = createServer(app);

// Configuration Socket.io
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// Configuration des handlers Socket.io
setupSocketHandlers(io);

// Utiliser le handler SvelteKit pour toutes les requêtes HTTP
app.use(handler);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Socket.io server ready`);
});
