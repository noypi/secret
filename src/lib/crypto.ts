// import {
//     webcrypto
// } from 'node:crypto';
import {
    isEmpty
} from 'lodash';
import {
    encode_str,
    decode_str,
    base64_u8
} from 'src/lib/helpers';

const IV_SIZE = 16;
const SALT_SIZE = 12;

//const { subtle } = webcrypto ?? Crypto;
const { subtle } = crypto;

const to_base64 = (abuff: ArrayBuffer) => Buffer.from(abuff).toString('base64');
const from_base64 = (base64: string) => Buffer.from(base64, 'base64');

interface EncryptParams {
    plaintext: string;
    password: string;
}

interface EncryptedMessage {
    e: string;
    i: string;
    s: string;
}

interface DecryptParams {
    message: EncryptedMessage;
    password: string;
}


async function get_key_material(password: string) {
    const password_encoded = encode_str(password);
    return subtle.importKey(
        "raw",
        password_encoded,
        "PBKDF2",
        false,
        ["deriveBits", "deriveKey"],
    );
}

export async function derive_key(key_material: CryptoKey, salt: ArrayBuffer) {
    const key = await subtle.deriveKey(
        {
            name: "PBKDF2",
            salt,
            iterations: 100000,
            hash: "SHA-256",
        },
        key_material,
        { name: "AES-CBC", length: 256 },
        true,
        ["encrypt", "decrypt"],
    );

    return key;
}


export async function encrypt({ plaintext, password }: EncryptParams) {
    const salt = crypto.getRandomValues(new Uint8Array(SALT_SIZE));
    const key_material = await get_key_material(password);
    const key = await derive_key(key_material, salt);

    const vector = crypto.getRandomValues(new Uint8Array(IV_SIZE));
    const buffer = encode_str(plaintext);
    const encrypted = await subtle.encrypt({ name: "AES-CBC", iv: vector }, key, buffer);
    const result = {
        i: to_base64(vector),
        s: to_base64(salt),
        e: to_base64(encrypted),
    };

    return result;
}

export async function decrypt({ password, message }: DecryptParams) {
    const { i, e, s } = message;
    if (isEmpty(e) || isEmpty(i) || isEmpty(s)) {
        return '';
    }

    const vector = from_base64(i);
    const salt = from_base64(s);
    const encrypted = from_base64(e);

    const key_material = await get_key_material(password);
    const key = await derive_key(key_material, salt);

    const decrypted = await subtle.decrypt({ name: "AES-CBC", iv: vector }, key, encrypted);
    return decode_str(decrypted);
}

export async function hash256(message: string) {
    const data = encode_str(message);
    return base64_u8(new Uint8Array(await subtle.digest("SHA-256", data)));
}
