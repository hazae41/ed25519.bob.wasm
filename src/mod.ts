import "../node_modules/@hazae41/stdbob/src/mod"

import { bigintref, bigints, blobref, blobs, ed25519, env, modules, pointers, textref, tupleref, tuples, wrapref } from "@hazae41/stdbob"
import { storages } from "./libs/storages/mod"

const sessions = new Set<usize>()

export function verify(session: externref): bool {
  return sessions.has(pointers.numerize(session))
}

export function nonce(pubkey: blobref): bigintref {
  return storages.nonces.get(pubkey)
}

export function call(module: textref, method: textref, params: tupleref, pubkey: blobref, signature: blobref): wrapref {
  const nonce = storages.nonces.get(pubkey)

  const message = blobs.encode(tuples.create5(env.uuid(), module, method, params, nonce))

  if (!ed25519.verify(pubkey, signature, message) && env.mode === 1)
    throw new Error("Invalid signature")

  storages.nonces.set(pubkey, bigints.add(nonce, bigints.one()))

  const session = tuples.create2(modules.self(), pubkey)

  sessions.add(pointers.numerize(session))

  return modules.call(module, method, tuples.concat(tuples.create1(session), params))
}