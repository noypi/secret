import { ref, toValue, watchEffect } from "vue";
import { isEmpty } from 'lodash';
import { decrypt } from "src/lib/crypto";

export function useDecryptMessage(json, password) {

    const secret_message = ref('');
    const secret_message_raw = ref({});
    const secret_password_error_message = ref('');

    watchEffect(async () => {
        secret_message.value = '';

        try {
            const encrypted_json = toValue(json);
            const pass = toValue(password);
            if (!isEmpty(encrypted_json.e)
                && !isEmpty(pass)) {

                //console.log('trying to decrypt')

                secret_message_raw.value = JSON.parse(await decrypt({
                    password: pass,
                    message: encrypted_json
                }));
            }
            else if (!isEmpty(encrypted_json)) {
                secret_message_raw.value = JSON.parse(encrypted_json.m);
            }

            if (!isEmpty(secret_message_raw.value)) {
                secret_message.value = secret_message_raw.value.s;
            }

            secret_password_error_message.value = '';
        }
        catch (ex) {
            secret_password_error_message.value = 'wrong password';
        }
    });

    return {
        secret_message,
        secret_message_raw,
        secret_password_error_message
    }

}

