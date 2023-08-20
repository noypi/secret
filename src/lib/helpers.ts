// import {
//     TextEncoder,
//     TextDecoder
// } from 'util';
import * as base64 from 'js-base64';
import { getCurrentInstance } from 'vue';

const decoder = new TextDecoder('utf8');
const encoder = new TextEncoder();

export const encode_str = (s: string) => encoder.encode(s);
export const decode_str = (b: Uint8Array | Buffer | Uint8ClampedArray) => decoder.decode(b);

export const base64_u8 = (data: Uint8Array) => base64.fromUint8Array(data);

export function data_url_to_file(data_url: string, filename: string, mime_type: string) {
    const decoded_data = data_url;
    let decoded_data_length = decoded_data.length;

    const u8 = new Uint8Array(decoded_data_length);
    while (decoded_data_length--) {
        u8[decoded_data_length] = decoded_data.charCodeAt(decoded_data_length);
    }
    return new File([u8], filename, { type: mime_type });
};

// use only on setup script
export function getSetupInstanceProperties() {
    const app = getCurrentInstance();
    return app?.appContext.config.globalProperties;
}
