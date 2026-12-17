declare module 'node:crypto' {
  export interface Argon2Options {
    message: string | Buffer;
    nonce: Buffer;
    parallelism: number;
    tagLength: number;
    memory: number;
    passes: number;
    secret?: Buffer;
    associatedData?: Buffer;
  }

  export function argon2(
    algorithm: 'argon2d' | 'argon2i' | 'argon2id',
    options: Argon2Options,
    callback: (err: Error | null, derivedKey: Buffer) => void,
  ): void;

  export function argon2Sync(
    algorithm: 'argon2d' | 'argon2i' | 'argon2id',
    options: Argon2Options,
  ): Buffer;
}
