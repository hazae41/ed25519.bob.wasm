import "../node_modules/@hazae41/stdbob/src/mod"

import { bigintref, bigints, blobref, blobs, ed25519, env, modules, pointers, storage, textref, texts, tupleref, tuples, wrapref, wraps } from "@hazae41/stdbob"

namespace nonces {

  export function get(identity: blobref): bigintref {
    const found = storage.get(tuples.create2(texts.fromString("nonce"), identity))

    if (!found)
      return bigints.zero()

    return wraps.unwrap<bigintref>(found)
  }

  export function set(identity: blobref, value: bigintref): void {
    storage.set(tuples.create2(texts.fromString("nonce"), identity), value)
  }

}

const sessions = new Set<usize>()

export function check(session: externref): bool {
  return sessions.has(pointers.numerize(session))
}

export function nonce(identity: blobref): bigintref {
  return nonces.get(identity)
}

export function call(module: textref, method: textref, params: tupleref, identity: blobref, signature: blobref): wrapref {
  const nonce = nonces.get(identity)

  const message = blobs.encode(tuples.create5(env.uuid(), module, method, params, nonce))

  if (!ed25519.verify(identity, signature, message) && env.mode === 1)
    throw new Error("Invalid signature")

  nonces.set(identity, bigints.add(nonce, bigints.one()))

  const session = tuples.create2(modules.self(), identity)

  sessions.add(pointers.numerize(session))

  return modules.call(module, method, tuples.concat(tuples.create1(session), params))
}