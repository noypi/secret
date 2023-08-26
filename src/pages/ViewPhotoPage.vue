<template>
    <div class="flex tw-justify-center q-pa-md">
        <q-spinner-ios v-if="show_spinner"
                       color="primary"
                       size="100px" />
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
import { useGoogleStore } from 'src/stores/google';

const $route = useRoute();
const $router = useRouter();
const $user = useUserStore();
const $google = useGoogleStore();

const { is_google_signedin, google_login, google_signin_ready } =
    useGoogleSignin();

const google_file_id = computed(() =>
    !isEmpty($route.params.id)
        // replace 'go' prefix
        ? $route.params.id.replace('go', '')
        : ''
);

const password = ref('');
const message = ref('');
const title = ref('');
const show_spinner = ref(true);

const {
    on_share,
    on_download,
    data_url
} = useCanvasFormHandlers();

onMounted(async () => {
    if (!isEmpty(google_file_id.value)) {
        const data = await $google.download_drive_file(google_file_id.value);
        data_url.value = 'data:image/png;base64,' + base64_u8(data);
        show_spinner.value = false;
    }
    else {
        $router.push('/');
    }
})

</script>
