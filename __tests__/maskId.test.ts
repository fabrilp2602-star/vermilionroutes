import { describe, it, expect } from 'vitest';
import { maskId } from '@/lib/maskId';

describe('maskId', () => {
  it('deja ver solo los 4 últimos', () => expect(maskId(' 0000001234 ')).toBe('••••1234'));
  it('no revela un valor corto', () => expect(maskId('123')).toBe('••••'));
  it('vacío queda vacío', () => expect(maskId(undefined)).toBe(''));
});
