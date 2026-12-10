# Ed25519

Use accounts with Ed25519 signatures and incrementing nonce

```tsx
713915c6280a3d9bd6c580febfff0736eb1d86e380184288f6158eea18032090
```

## Development

Compile the module

```bash
npm run prepack
```

Deploy it with [Turbo](https://github.com/hazae41/turbo)

## Usage

### Server-side module

Ensure your target module function accepts a session (packref) as its first parameter, subsequent parameters can be anything you want

```tsx
import { blobs, modules, tupleref, tuples, sha256, textref, texts } from "@hazae41/stdbob"

namespace addresses {

  export function get(session: tupleref): blobref {
    const module = wraps.unwrap<textref>(tuples.get(session, 0))

    if (!wraps.unwrap<bool>(modules.call(module, texts.fromString("check"), tuples.create1(session))))
      throw new Error("Invalid session")

    if (tuples.length(session) === 1)
      return module

    return sha256.digest(blobs.encode(session))
  }

}

export function test(session: packref): bool {
  const caller = addresses.get(session)

  console.log(blobs.toBase16(caller))

  return true
}
```

### Client-side pseudocode

Generate an Ed25519 keypair

```tsx
const sigkey = generate()
```

Export your public key

```tsx
const pubkey = export(sigkey)
```

Pack the Ed25519 module address (unprefixed hex text) with your public key (blob)

```tsx
const encoded = encode([ed25519, pubkey])
```

Compute your account address by computing the SHA-256 of the pack

```tsx
const account = sha256(encoded).toHex()
```

Get your nonce (bigint) by executing the `nonce(pubkey)` function on the Ed25519 module

```tsx
const nonce = await call<bigint>(ed25519, "nonce", [pubkey])
```

Create the payload to your target module and only consider params after the session

```tsx
const message = encode([chainuuid, module, method, params, nonce])
```

Sign the payload with your Ed25519 private key

```tsx
const signature = sign(sigkey, message)
```

Execute the `call(module, method, params, pubkey, signature)` function on the Ed25519 module

```tsx
const result = await call(ed25519, "call", [module, method, params, pubkey, signature]))
```

Verify your nonce has been incremented

```tsx
const nonce = await call<bigint>(ed25519, "nonce", [account])
```

Done!