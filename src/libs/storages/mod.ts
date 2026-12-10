import { bigintref, bigints, blobref, storage, texts, tuples, wraps } from "@hazae41/stdbob"

export namespace storages {

  export namespace nonces {

    export function get(pubkey: blobref): bigintref {
      const found = storage.get(tuples.create2(texts.fromString("nonce"), pubkey))

      if (!found)
        return bigints.zero()

      return wraps.unwrap<bigintref>(found)
    }

    export function set(pubkey: blobref, value: bigintref): void {
      storage.set(tuples.create2(texts.fromString("nonce"), pubkey), value)
    }

  }

}