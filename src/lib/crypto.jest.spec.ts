const { describe, expect, it } = require('@jest/globals');
const { TextDecoder, TextEncoder } = require('util');

const { encrypt, decrypt } = require('./crypto');

describe('crypto test', () => {
    it('encrypt -> decrypt', async () => {

        const tests = [
            ['some message 1', 'some password'],
            ['my very long message', 'no more password'],
            ['another long message', 'which password?']
        ]

        for (const test of tests) {
            const plain = test[0];
            const pass = test[1];
            const encrypted_message = await encrypt({
                plaintext: plain,
                password: pass,
            })

            const decr = await decrypt({
                message: encrypted_message,
                password: pass
            });

            expect(decr).toBe(plain);
        }


    })

    it('decoder test', async () => {
        const enc = new TextEncoder();
        const dec = new TextDecoder();

        const e1 = enc.encode('some data');
        const e2 = enc.encode('some data longer');

        expect(dec.decode(e1)).toBe('some data');
        expect(dec.decode(e2)).toBe('some data longer');
    })
})
