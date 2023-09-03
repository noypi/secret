<template>
    <div class="flex tw-justify-center q-pa-md">
        <div v-if="!isEmpty(error_message)">{{ error_message }}</div>
        <q-spinner-ios v-if="show_spinner"
                       color="primary"
                       size="100px" />
        <CanvasForm :data-url="data_url"
                    v-model:message="message"
                    v-model:password="password"
                    v-model:title="title"
                    :img-direct-link="img_direct_link"
                    :file-id="google_file_id"
                    @share="on_share"
                    @download="on_download" />
    </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';
import { computed, onMounted, ref, watch } from 'vue';
import { isEmpty } from 'lodash';

import CanvasForm from 'src/components/CanvasForm.vue';
import GoogleSigninForm from 'src/components/GoogleSigninForm.vue';
import { useCanvasFormHandlers, useGoogleSignin } from 'src/features';
import { useUserStore } from 'src/stores/user';
import { base64_u8 } from 'src/lib/helpers';
import { useGoogleStore } from 'src/stores/google';
import { compileScript } from 'vue/compiler-sfc';

const $route = useRoute();
const $router = useRouter();
const $user = useUserStore();
const $google = useGoogleStore();

$user.set_show_header(true);

const { is_google_signedin, google_login, google_signin_ready } =
    useGoogleSignin();

const google_file_id = computed(() =>
    !isEmpty($route.params.id)
        // replace 'go' prefix
        ? $route.params.id.replace('go', '')
        : ''
);

const error_message = ref('');
const password = ref('');
const message = ref('');
const title = ref(<string>$route.query.title ?? '');
const show_spinner = ref(true);
const img_direct_link = ref('');

const {
    on_share,
    on_download,
    data_url
} = useCanvasFormHandlers();

function reset_data() {
    title.value = !isEmpty($route.query?.title)
        ? $route.query?.title
        : '';
    password.value = '';
    message.value = '';
}

async function download_file(file_id: string) {
    const { data, download_url } = await $google.download_drive_file(google_file_id.value);

    reset_data();

    img_direct_link.value = download_url;
    data_url.value = 'data:image/png;base64,' + base64_u8(data);
    show_spinner.value = false;
    error_message.value = '';
}

onMounted(async () => {
    if (!isEmpty(google_file_id.value)) {
        try {
            await download_file(google_file_id.value);
        }
        catch (e) {
            show_spinner.value = false;
            console.error('file not found', { e });
            console.error(e.stack)
            error_message.value = 'file not found'
        }
    }
    else {
        $router.push('/create-key');
    }
})

</script>
