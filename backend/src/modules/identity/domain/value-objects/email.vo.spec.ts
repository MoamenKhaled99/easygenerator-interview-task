import { Email } from './email.vo';

describe('Email value object', () => {
  it('normalizes case and surrounding whitespace', () => {
    const result = Email.create('  Jane@Example.COM ');
    expect(result.isSuccess).toBe(true);
    expect(result.value.value).toBe('jane@example.com');
  });

  it.each(['not-an-email', 'missing-at.com', '@no-local.com', 'no-domain@', 'a@b'])(
    'rejects "%s"',
    (value) => {
      expect(Email.create(value).isFailure).toBe(true);
    },
  );
});
