import { ref, toValue } from "vue";
import { get_proto, get_reader_iterator } from "src/lib/proto";
import { useDecryptMessage } from "./useDecryptMessage";

export function useReadSecretMessage(password) {
    const secret_message_json = ref(null);

    async function try_read_message(data) {
        secret_message_json.value = null;
        const u8 = toValue(data);

        const proto = get_proto(u8, {
            mark_start: 'saif'
        })

        const reader = proto.get_stream_reader();
        if (!reader) {
            console.debug('no secret message');
            return;
        }

        secret_message_json.value = await get_hidden_message(reader);
    }

    const {
        secret_message,
        secret_message_raw,
        secret_password_error_message
    } = useDecryptMessage(secret_message_json, password);

    return {
        secret_message_json,
        try_read_message,
        secret_message,
        secret_message_raw,
        secret_password_error_message
    }
}

async function get_hidden_message(reader: ReadableStream) {
    const iterator = get_reader_iterator(reader);
    let hidden_message = '';
    for await (const chunk of iterator) {
        hidden_message += chunk;
    }

    const message_json = JSON.parse(hidden_message);
    return message_json;
}
