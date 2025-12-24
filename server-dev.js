import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { setupSocketHandlers } from './src/lib/server/socketHandler.js';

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

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`🚀 Socket.io server running on http://localhost:${PORT}`);
    console.log(`💬 WebSocket server ready for connections`);
    console.log(`\n⚡ Vite dev server should be running on http://localhost:5173`);
    console.log(`   Make sure to run it in a separate terminal with: npm run dev\n`);
});
