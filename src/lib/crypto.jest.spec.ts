const { describe, expect, it } = require('@jest/globals');
const { TextDecoder, TextEncoder } = require('util');

const { encrypt, decrypt } = require('./crypto');

describe('crypto test', () => {
    it('encrypt -> decrypt', async () => {

        const PLAIN = 'some long message';
        const PASSWORD = 'my password';


        const encrypted_message = await encrypt({
            plaintext: PLAIN,
            password: PASSWORD,
        })

        const decr = await decrypt({
            message: encrypted_message,
            password: PASSWORD
        });

        expect(decr).toBe(PLAIN);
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
