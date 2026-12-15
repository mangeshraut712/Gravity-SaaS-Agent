import { afterEach, describe, expect, it, vi } from 'vitest';
import { SkillsPlatform } from '../../../apps/gateway/src/services/skills-platform.js';
import { GravityMemory } from '@gravity/memory';
import { GravityMCPClient } from '@gravity/mcp-client';

function newPlatform() {
    const memory = new GravityMemory('test-key');
    vi.spyOn(memory, 'getEffectiveContext').mockResolvedValue({
        system: [],
        messages: [{ role: 'user', content: 'hi' }],
    });
    return new SkillsPlatform(memory, new GravityMCPClient());
}

describe('SkillsPlatform workspaces', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('gives workspaces created in the same millisecond different ids', async () => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
        const skills = newPlatform();

        const first = await skills.createWorkspace('user-1', 'Ops');
        const second = await skills.createWorkspace('user-2', 'Support');

        expect(second.id).not.toBe(first.id);
        expect(first.userId).toBe('user-1');
    });

    it('does not run a skill in another user\'s workspace', async () => {
        const skills = newPlatform();
        const workspace = await skills.createWorkspace('user-1', 'Ops');

        await expect(skills.executeSkill('web-search', workspace.id, 'user-2', 'x')).rejects.toThrow(
            /Workspace not found/,
        );
        const own = await skills.executeSkill('web-search', workspace.id, 'user-1', 'x');
        expect(own.userId).toBe('user-1');
    });
});
