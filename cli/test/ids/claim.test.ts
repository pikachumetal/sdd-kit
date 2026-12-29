import { describe, it, expect } from 'vitest';
import { isBusyRef } from '../../src/ids/claim.ts';

describe('isBusyRef', () => {
  it('tells another push in flight from a protected branch', () => {
    const busy = "remote: error: cannot lock ref 'refs/heads/develop': Unable to create './refs/heads/develop.lock': File exists.\n ! [remote rejected] develop -> develop (reference already exists)";
    const guarded = 'remote: protegida\n ! [remote rejected] develop -> develop (pre-receive hook declined)';
    expect([isBusyRef(busy), isBusyRef(guarded)]).toEqual([true, false]);
  });
});
