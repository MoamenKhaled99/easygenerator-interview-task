import { UserName } from './user-name.vo';

describe('UserName value object', () => {
  it('accepts a name of at least 3 characters and trims it', () => {
    const result = UserName.create('  Jane  ');
    expect(result.isSuccess).toBe(true);
    expect(result.value.value).toBe('Jane');
  });

  it.each(['', 'ab', '  x '])('rejects too-short name "%s"', (value) => {
    expect(UserName.create(value).isFailure).toBe(true);
  });
});
