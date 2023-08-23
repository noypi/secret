import { Ref, watch, ref, toValue, watchEffect, WatchSource } from "vue";
import {
    useTokenClient,
    type AuthCodeFlowSuccessResponse,
    type AuthCodeFlowErrorResponse
} from "vue3-google-signin";
import { useUserStore } from "src/stores/user";

export interface UseGoogleSigninParams {
    on_success?: (response: AuthCodeFlowSuccessResponse) => Promise<void>;
    on_failure?: (error: AuthCodeFlowErrorResponse) => Promise<void>;
    trigger: WatchSource;
}

export function useGoogleSignin({ trigger, on_success, on_failure }: UseGoogleSigninParams) {
    const $user = useUserStore();

    const is_google_signedin = ref($user.is_google_signin());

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

    watch(
        trigger,
        async () => is_google_signedin.value = $user.is_google_signin()
    );

    async function on_google_signin_success(response: AuthCodeFlowSuccessResponse) {
        is_google_signedin.value = true;
        console.log('onsigin', { response })
        await $user.set_google_access_token(response.access_token);
        on_success && await on_success(response);
    }

    async function on_google_signin_error(error: AuthCodeFlowErrorResponse) {
        is_google_signedin.value = false;
        on_failure && await on_failure(error);
    }

    return {
        is_google_signedin,
        google_login: login,
        google_signin_ready: isReady
    }
}
