import { ref, toValue, unref, watchEffect } from 'vue';
import { isEmpty } from 'lodash';
import * as png_encoder from 'fast-png';

import { useEncodedPng } from './encoded_png';
import { get_proto } from 'src/lib/proto';
import { encrypt } from 'src/lib/crypto';

export function useHideMessage(message, password) {

    async function inject_message(image_data) {
        const u8 = image_data.data;

        const proto = get_proto(u8, {
            mark_start: 'saif'
        });

        let to_write;
        if (!isEmpty(password.value)) {
            const encrypted_message = await encrypt({
                plaintext: toValue(message),
                password: password.value,
            });
            to_write = JSON.stringify(encrypted_message);
        }
        else {
            to_write = JSON.stringify({
                m: toValue(message)
            });
        }

        const writer = proto.get_stream_writer().getWriter();
        await writer.write(to_write);
        await writer.close();

        return png_encoder.encode(image_data);
    }

    return {
        inject_message
    }
}
