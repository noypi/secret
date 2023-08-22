import { ref, toValue, watchEffect } from "vue";
import { isEmpty } from 'lodash';
import { decrypt } from "src/lib/crypto";

export function useDecryptMessage(json, password) {

    const secret_message = ref('');
    const secret_password_error_message = ref('');

    watchEffect(() => {
        secret_message.value = '';
        secret_password_error_message.value = '';

        try {
            const encrypted_json = toValue(json);
            if (!isEmpty(encrypted_json.e)
                && !isEmpty(password.value)) {

                secret_message.value = await decrypt({
                    password: password.value,
                    message: encrypted_json
                })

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

