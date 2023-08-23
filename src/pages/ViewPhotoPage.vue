<template>
    <div class="flex tw-justify-center q-pa-md">
        <GoogleSigninForm v-if="!is_google_signedin"
                          class="tw-max-w-sm"
                          :is-ready="google_signin_ready"
                          :google-login="google_login">

        </GoogleSigninForm>

        <CanvasForm :data-url="data_url"
                    v-model:message="message"
                    v-model:password="password"
                    v-model:title="title"
                    :file-id="google_file_id"
                    @share="on_share"
                    @download="on_download" />
    </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { computed, onMounted, ref } from 'vue';
import { isEmpty } from 'lodash';

import CanvasForm from 'src/components/CanvasForm.vue';
import GoogleSigninForm from 'src/components/GoogleSigninForm.vue';
import { useCanvasFormHandlers, useGoogleSignin } from 'src/features';
import { useUserStore } from 'src/stores/user';
import { base64_u8 } from 'src/lib/helpers';

const $route = useRoute();
const $router = useRouter();
const $user = useUserStore();

const { is_google_signedin, google_login, google_signin_ready } =
    useGoogleSignin({ trigger: () => '' });

const google_file_id = computed(() =>
    !isEmpty($route.params.id)
        // replace 'go' prefix
        ? $route.params.id.replace('go', '')
        : ''
);

const password = ref('');
const message = ref('');
const title = ref('');

const {
    on_share,
    on_download,
    data_url
} = useCanvasFormHandlers();

onMounted(async () => {
    if (!isEmpty(google_file_id.value)) {
        const data = await $user.download_drive_file(google_file_id.value);
        data_url.value = 'data:image/png;base64,' + base64_u8(data);
    }
    else {
        $router.push('/');
    }
})

</script>
