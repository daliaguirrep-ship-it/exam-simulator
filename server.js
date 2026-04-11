const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);
// when using middleware `hostname` and `port` must be provided below
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const server = createServer(async (req, res) => {
        try {
            const parsedUrl = parse(req.url, true);
            await handle(req, res, parsedUrl);
        } catch (err) {
            console.error('Error occurred handling', req.url, err);
            res.statusCode = 500;
            res.end('internal server error');
        }
    });

    const io = new Server(server, {
        path: '/api/socket',
        maxHttpBufferSize: 1e7, // Increase buffer to 10MB
        // Render / proxies: permitir handshake desde el mismo origen y dominios públicos
        cors: {
            origin: true,
            methods: ['GET', 'POST'],
        },
        transports: ['websocket', 'polling'],
    });

    let currentLogo = null;

    io.on('connection', (socket) => {
        console.log('Client connected', socket.id);

        // Send existing logo to new clients
        if (currentLogo) {
            socket.emit('logo-updated', currentLogo);
        }

        socket.on('upload-logo', (base64) => {
            console.log('Logo received, broadcasting...');
            currentLogo = base64;
            io.emit('logo-updated', base64);
        });

        socket.on('join-exam', (studentData) => {
            console.log('Student joined:', studentData);
            socket.join('students');
            // Broadcast to admin room
            io.to('admin').emit('student-joined', { ...studentData, socketId: socket.id });
        });

        socket.on('join-admin', () => {
            console.log('Admin joined');
            socket.join('admin');
        });

        socket.on('update-progress', (data) => {
            io.to('admin').emit('student-progress', { ...data, socketId: socket.id });
        });

        socket.on('cancel-exam', (targetSocketId) => {
            io.to(targetSocketId).emit('exam-cancelled');
        });

        socket.on('submit-exam', (data) => {
            io.to('admin').emit('student-submitted', { ...data, socketId: socket.id });
        });

        // Proctoring Events
        socket.on('proctoring_status', (data) => {
            io.to('admin').emit('proctoring_status_update', { ...data, socketId: socket.id });
        });

        socket.on('proctoring_alert', (data) => {
            io.to('admin').emit('proctoring_alert_triggered', { ...data, socketId: socket.id });
        });

        socket.on('exam_fraud_cancel', (data) => {
            io.to('admin').emit('exam_fraud_cancel_triggered', { ...data, socketId: socket.id });
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected', socket.id);
            io.to('admin').emit('student-disconnected', socket.id);
        });
    });

    const { networkInterfaces } = require('os');

    // 0.0.0.0: escuchar en todas las interfaces (necesario en Render, Docker, etc.)
    server.listen(port, '0.0.0.0', () => {
        const nets = networkInterfaces();
        let localIp = 'localhost';

        for (const name of Object.keys(nets)) {
            for (const net of nets[name]) {
                // Skip over non-IPv4 and internal (i.e. 127.0.0.1) addresses
                if (net.family === 'IPv4' && !net.internal) {
                    localIp = net.address;
                }
            }
        }

        console.log('Servidor listo');
        console.log(`> Admin (Tú): http://localhost:${port}/admin`);
        console.log(`> Alumnos (Wi-Fi): http://${localIp}:${port}`);
    });
});
