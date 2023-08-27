import { Ref, watch, ref, toValue, watchEffect, WatchSource, computed } from "vue";
import {
    useTokenClient,
    type AuthCodeFlowSuccessResponse,
    type AuthCodeFlowErrorResponse
} from "vue3-google-signin";
import { isEmpty, merge } from 'lodash';
import { USER_INFO_KEY, useUserStore } from "src/stores/user";
import { useStorageStore } from "src/stores/storage";
import { GOOGLE_USER_INFO_KEY, useGoogleStore } from 'src/stores/google';

export interface UseGoogleSigninParams {
    on_success?: (response: AuthCodeFlowSuccessResponse) => Promise<void>;
    on_failure?: (error: AuthCodeFlowErrorResponse) => Promise<void>;
}

const noop = () => { };

export function useGoogleSignin(params?: UseGoogleSigninParams) {
    const { on_success, on_failure } = merge({
        on_success: noop,
        on_failure: noop
    }, params);

    //const $user = useUserStore();
    const $store = useStorageStore();
    const $google = useGoogleStore();
    const is_google_signedin = ref($google.is_signed_in);

    const { isReady, login } = useTokenClient({
        disableAutomaticPrompt: true,
        onSuccess: on_google_signin_success,
        onError: on_google_signin_error,
        scope: [
            'https://www.googleapis.com/auth/drive.appdata',
            'https://www.googleapis.com/auth/drive.file',
            'https://www.googleapis.com/auth/drive.install'
        ]
    });

    async function on_google_signin_success(response: AuthCodeFlowSuccessResponse) {
        // this is set at watch on localStorage
        // is_google_signedin.value = true;
        console.log('onlogin', { response })
        await $google.set_access_token(response.access_token);

        await on_success(response);
    }

    async function on_google_signin_error(error: AuthCodeFlowErrorResponse) {
        await on_failure(error);
    }

    watch(
        $store.get_watch(GOOGLE_USER_INFO_KEY),
        () => {
            is_google_signedin.value = $google.is_signed_in;
        }
    );

    return {
        is_google_signedin,
        google_login: () => login({ prompt: 'consent' }),
        google_signin_ready: isReady
    }
}
