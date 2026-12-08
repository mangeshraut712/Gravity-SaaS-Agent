import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WebSocket } from 'ws';
import { WebSocketManager } from '../../../apps/gateway/src/services/websocket.js';

async function listen(server: Server): Promise<number> {
    await new Promise<void>((resolve) => server.listen(0, resolve));
    return (server.address() as AddressInfo).port;
}

describe('WebSocketManager per-user queues', () => {
    const cleanups: Array<() => Promise<void> | void> = [];
    const previousOrigin = process.env.WS_ALLOWED_ORIGINS;

    afterEach(async () => {
        for (const cleanup of cleanups.splice(0)) await cleanup();
        if (previousOrigin === undefined) delete process.env.WS_ALLOWED_ORIGINS;
        else process.env.WS_ALLOWED_ORIGINS = previousOrigin;
    });

    async function connect() {
        process.env.WS_ALLOWED_ORIGINS = 'http://localhost:3000';
        const server = createServer();
        const manager = new WebSocketManager(server, { maxClients: 5 });
        const port = await listen(server);
        cleanups.push(async () => {
            manager.shutdown();
            if (server.listening) await new Promise<void>((resolve) => server.close(() => resolve()));
        });

        const open = async () => {
            const messages: Array<Record<string, unknown>> = [];
            const ws = new WebSocket(`ws://127.0.0.1:${port}/ws`, { headers: { origin: 'http://localhost:3000' } });
            ws.on('message', (data) => messages.push(JSON.parse(data.toString())));
            cleanups.push(() => ws.close());
            await vi.waitFor(() => {
                if (messages.length === 0) throw new Error('waiting for welcome');
            });
            return { ws, messages, clientId: (messages[0].data as { clientId: string }).clientId };
        };
        return { manager, open };
    }

    it('does not hand a user\'s queued message to another client that subscribes to its channel', async () => {
        const { manager, open } = await connect();
        manager.sendToUser('victim', { secret: 'otp-123' });

        const attacker = await open();
        manager.authenticateClient(attacker.clientId, 'attacker', 'PRO');
        attacker.ws.send(JSON.stringify({ type: 'subscribe', channel: 'user-victim', timestamp: new Date() }));
        await vi.waitFor(() => {
            if (!attacker.messages.some((m) => (m.data as { error?: string })?.error)) throw new Error('waiting for denial');
        });

        expect(JSON.stringify(attacker.messages)).not.toContain('otp-123');
    });

    it('delivers queued messages to the user once they authenticate', async () => {
        const { manager, open } = await connect();
        manager.sendToUser('victim', { secret: 'otp-123' });

        const owner = await open();
        manager.authenticateClient(owner.clientId, 'victim', 'PRO');
        await vi.waitFor(() => {
            if (!owner.messages.some((m) => (m.data as { secret?: string })?.secret === 'otp-123')) {
                throw new Error('waiting for queued message');
            }
        });
    });

    it('keeps queued messages when the socket cannot take them yet', async () => {
        const { manager, open } = await connect();
        manager.sendToUser('victim', { secret: 'otp-123' });

        const owner = await open();
        const internals = manager as unknown as {
            clients: Map<string, { ws: { readyState: number } }>;
            messageQueue: Map<string, unknown[]>;
        };
        const socket = internals.clients.get(owner.clientId)!.ws;
        Object.defineProperty(socket, 'readyState', { value: WebSocket.CLOSING, configurable: true });

        manager.authenticateClient(owner.clientId, 'victim', 'PRO');
        expect(internals.messageQueue.get('user-victim')).toEqual([{ secret: 'otp-123' }]);

        delete (socket as { readyState?: number }).readyState;
        manager.authenticateClient(owner.clientId, 'victim', 'PRO');
        await vi.waitFor(() => {
            if (!owner.messages.some((m) => (m.data as { secret?: string })?.secret === 'otp-123')) {
                throw new Error('waiting for queued message');
            }
        });
        expect(internals.messageQueue.has('user-victim')).toBe(false);
    });

    it('queues a message for a user whose only socket is closing and delivers it on subscribe', async () => {
        const { manager, open } = await connect();
        const owner = await open();
        manager.authenticateClient(owner.clientId, 'victim', 'PRO');
        const internals = manager as unknown as {
            clients: Map<string, { ws: { readyState: number } }>;
            messageQueue: Map<string, unknown[]>;
        };
        const socket = internals.clients.get(owner.clientId)!.ws;
        Object.defineProperty(socket, 'readyState', { value: WebSocket.CLOSING, configurable: true });

        manager.sendToUser('victim', { secret: 'otp-123' });
        const queued = internals.messageQueue.get('user-victim');
        // Restore the real state first so a failed assertion cannot hang the shutdown
        delete (socket as { readyState?: number }).readyState;
        expect(queued).toEqual([{ secret: 'otp-123' }]);

        owner.ws.send(JSON.stringify({ type: 'subscribe', channel: 'user-victim', timestamp: new Date() }));
        await vi.waitFor(() => {
            if (!owner.messages.some((m) => (m.data as { secret?: string })?.secret === 'otp-123')) {
                throw new Error('waiting for queued message');
            }
        });
        expect(internals.messageQueue.has('user-victim')).toBe(false);
    });
});
