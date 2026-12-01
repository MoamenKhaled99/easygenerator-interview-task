import { Password } from './password.vo';

describe('Password value object', () => {
  it('accepts a password meeting every rule', () => {
    const result = Password.create('Str0ng!pass');
    expect(result.isSuccess).toBe(true);
    expect(result.value.value).toBe('Str0ng!pass');
  });

  it.each([
    ['shorter than 8 chars', 'A1!a'],
    ['missing a letter', '1234567!'],
    ['missing a number', 'abcdefg!'],
    ['missing a special char', 'abcdefg1'],
  ])('rejects a password %s', (_label, value) => {
    const result = Password.create(value);
    expect(result.isFailure).toBe(true);
    expect(result.error.code).toBe('WEAK_PASSWORD');
  });
});
