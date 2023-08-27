import { ref, toValue, watchEffect } from "vue";
import { isEmpty } from 'lodash';
import { decrypt } from "src/lib/crypto";

export function useDecryptMessage(json, password) {

    const secret_message = ref('');
    const secret_password_error_message = ref('');

    watchEffect(async () => {
        secret_message.value = '';
        secret_password_error_message.value = '';

        try {
            const encrypted_json = toValue(json);
            const pass = toValue(password);
            if (!isEmpty(encrypted_json.e)
                && !isEmpty(pass)) {

                console.log('trying to decrypt')

                secret_message.value = await decrypt({
                    password: pass,
                    message: encrypted_json
                })
            }
            else if (!isEmpty(encrypted_json)) {
                secret_message.value = encrypted_json.m;
            }
        }
        catch (ex) {
            secret_password_error_message.value = 'wrong password';
        }
    });

    return {
        secret_message,
        secret_password_error_message
    }

}

