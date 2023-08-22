import { ref, toValue, watchEffect } from "vue";
import {
    useTokenClient,
    type AuthCodeFlowSuccessResponse,
    type AuthCodeFlowErrorResponse
} from "vue3-google-signin";
import { useUserStore } from "src/stores/user";
import { watch } from "fs";

export interface UseGoogleSigninParams {
    on_success?: () => Promise<void>;
    on_failure?: () => Promise<void>;
}

export function useGoogleSignin(trigger, { on_success, on_failure }: UseGoogleSigninParams) {
    const $user = useUserStore();

    const is_google_signedin = ref(false);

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
        async () => is_google_signedin.value = await $user.is_google_signin()
    );

    async function on_google_signin_success(response: AuthCodeFlowSuccessResponse) {
        is_google_signedin.value = true;
        await $user.set_google_access_token(response.access_token);
        on_success && await on_success();
    }

    async function on_google_signin_error(error: AuthCodeFlowErrorResponse) {
        is_google_signedin.value = false;
        on_failure && await on_failure();
    }

    return {
        is_google_signedin,
        login,
        isReady
    }
}
