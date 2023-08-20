<template>
    <div class="canvas-form relative-position no-wrap q-mt-sm">
        <div class="q-img__content full-width">
            <div v-if="!is_edit"
                 :class="{ 'full-width': !isEmpty(secret_message) }"
                 class="text-subtitle1 row">
                <span class="col">
                    <q-btn round
                           color="orange"
                           icon="edit"
                           @click="is_edit = !is_edit" />
                </span>
                <span v-if="secret_password_required"
                      class="q-ml-md text-orange text-h6">
                    Secret Message Detected
                </span>
                <span v-if="secret_password_required"
                      class="q-ml-lg col">
                    <q-input input-class="text-white text-h6"
                             label-color="orange"
                             label="Password Required"
                             v-model="password"
                             :error="!isEmpty(secret_password_error_message)"
                             :error-message="secret_password_error_message"
                             @update:model-value="debounce_decrypt_message"
                             :type="is_pwd ? 'password' : 'text'"
                             class="">
                        <template v-slot:prepend>
                            <q-icon :name="is_pwd ? 'visibility' : 'visibility_off'"
                                    color="orange"
                                    @click="is_pwd = !is_pwd" />
                        </template>
                    </q-input>
                </span>
                <span v-if="!isEmpty(secret_message)"
                      class="q-ml-lg full-width">
                    <q-input class=""
                             input-class="text-subtitle1 text-white"
                             label-color="orange"
                             label="Secret Message"
                             filled
                             type="textarea"
                             v-model="secret_message"
                             readonly />
                </span>
            </div>

            <div v-if="is_edit"
                 class="text-subtitle1 full-width text-orange">

                <span class="">
                    <q-btn round
                           color="orange"
                           icon="email"
                           @click="is_edit = !is_edit" />
                </span>

                <q-input input-class="text-white text-h8"
                         label-color="orange"
                         label="Title"
                         v-model="title"
                         @update:model-value="title => emits('update:title', title as string)"
                         class="">
                    <template v-slot:prepend>
                        <q-icon name="edit" />
                    </template>
                </q-input>

                <q-input input-class="text-white text-h6"
                         label-color="orange"
                         label="Password"
                         v-model="password"
                         @update:model-value="password => emits('update:password', password as string)"
                         :type="is_pwd ? 'password' : 'text'"
                         class="">
                    <template v-slot:prepend>
                        <q-icon :name="is_pwd ? 'visibility' : 'visibility_off'"
                                color="orange"
                                @click="is_pwd = !is_pwd" />
                    </template>
                </q-input>

                <q-input input-class="text-white text-weight-medium text-h6"
                         label-color="orange"
                         label="Write your message (upload photos to Google drive before sharing)"
                         v-model="message"
                         filled
                         type="textarea"
                         @update:model-value="message => emits('update:message', message as string)" />

                <div class="q-mt-sm q-gutter-x-md">
                    <q-btn v-if="show_download_btn"
                           class=""
                           square
                           color="primary"
                           icon="download"
                           @click="on_download" />
                    <q-btn v-if="isReady && show_google_signin"
                           class=""
                           square
                           color="secondary"
                           icon="eva-google-outline"
                           label="signin to google"
                           @click="login" />
                    <q-btn v-if="show_share_btn"
                           class=""
                           square
                           color="secondary"
                           icon="share"
                           @click="on_share" />
                </div>
            </div>

            <canvas ref="canvas"
                    class="canvas full-width"
                    crossOrigin="Anonymous"></canvas>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar';
import { computed, onMounted, ref, watch } from 'vue';
import { isEmpty, debounce } from 'lodash';
// https://vue3-google-signin.vercel.app/components/google-signin-button.html
import {
    useTokenClient,
    type AuthCodeFlowSuccessResponse,
    type AuthCodeFlowErrorResponse
} from "vue3-google-signin";
import * as png_encoder from 'fast-png';
import * as jpeg_encoder from 'jpeg-js';
import { get_proto, get_reader_iterator } from 'src/lib/proto';
import { base64_u8, data_url_to_file } from 'src/lib/helpers';
import { encrypt, decrypt } from 'src/lib/crypto';
import { useUserStore } from 'src/stores/user';
import { getSetupInstanceProperties } from 'src/lib/helpers';

const props = defineProps({
    data_url: String,
    width: String,
})

export interface DownloadEventParams {
    data_url: string;
    filename: string;
}

export interface ShareEventParams {
    file: File;
    filename: string;
}

const emits = defineEmits<{
    (e: 'update:password', password: string): void
    (e: 'update:title', title: string): void
    (e: 'update:message', message: string): void
    (e: 'share', share: ShareEventParams): void
    (e: 'download', download: DownloadEventParams): void
}>()

const $q = useQuasar();
const $user = useUserStore();
const { $axios } = getSetupInstanceProperties();

const is_edit = ref(false);
const is_pwd = ref(true);
const show_download_btn = ref(true);
const show_share_btn = ref(false);
const show_google_signin = ref(true);

const canvas = ref(null);
const title = ref('');
const password = ref('');
const message = ref('');
const secret_password_required = ref(false);
const secret_message_json = ref(null);
const secret_message = ref('');
const secret_password_error_message = ref('');

const image_cache = new Image();
image_cache.onload = on_load_image_cache;

const image_logo = new Image();
const img_subtitle1 = ref('none');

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

const debounce_decrypt_message = debounce(decrypt_message, 500);

async function on_google_signin_success(response: AuthCodeFlowSuccessResponse) {
    show_google_signin.value = false;
    await $user.set_google_access_token(response.access_token);
}

function on_google_signin_error(error: AuthCodeFlowErrorResponse) {
}

function embed_logo(ctx) {
    ctx.drawImage(
        image_logo,
        10, 0, image_logo.width, image_logo.height
    )
}

function on_load_image_cache() {
    const ctx = canvas.value.getContext('2d', { willReadFrequently: true });

    canvas.value.height = image_cache.height;
    canvas.value.width = image_cache.width;
    ctx.drawImage(
        image_cache,
        0, 0, image_cache.width, image_cache.height
    );

    try_read_message();

    if (isEmpty(secret_message_json.value)) {
        embed_logo(ctx);
    }
}

async function on_download() {
    const u8 = await inject_message();
    emits('download', {
        filename: title.value,
        data_url: 'data:image/png;base64,' + base64_u8(u8)
    })
}

async function on_share() {
    const u8 = await inject_message();
    const data = base64_u8(u8);
    const file = data_url_to_file(data, title.value, 'image/png');

    emits('share', {
        file,
        filename: title.value
    });
}

async function try_read_message() {
    const ctx = canvas.value.getContext('2d', { willReadFrequently: true });

    const image_data = ctx.getImageData(
        0, 0, canvas.value.width, canvas.value.height
    );

    const proto = get_proto(image_data.data, {
        mark_start: 'saif'
    })

    const reader = proto.get_stream_reader();
    if (!reader) {
        console.debug('no secret message');
        return;
    }

    secret_message_json.value = await get_hidden_message(reader);
    secret_password_required.value = !isEmpty(secret_message_json.value.e);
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

async function inject_message() {
    const ctx = canvas.value.getContext('2d', { willReadFrequently: true });

    const image_data = ctx.getImageData(
        0, 0, canvas.value.width, canvas.value.height
    );

    const proto = get_proto(image_data.data, {
        mark_start: 'saif'
    });

    let to_write;
    if (!isEmpty(password.value)) {
        const encrypted_message = await encrypt({
            plaintext: message.value as string,
            password: password.value as string,
        });
        to_write = JSON.stringify(encrypted_message);
    }
    else {
        to_write = JSON.stringify({
            m: message.value as string
        });
    }

    const writer = proto.get_stream_writer().getWriter();
    await writer.write(to_write);
    await writer.close();

    //return encode(image_data, 99).data;
    return png_encoder.encode(image_data);
}

async function decrypt_message() {
    try {
        if (!isEmpty(secret_message_json.value?.e) && !isEmpty(password.value)) {
            secret_message.value = await decrypt({
                password: password.value,
                message: secret_message_json.value
            });

            secret_password_error_message.value = '';
        }
    }
    catch (e) {
        console.log('wrong message')
        secret_password_error_message.value = 'wrong password';
    }
}

function reset_data() {
    is_edit.value = false;
    password.value = '';
    message.value = '';
    title.value = '';

    secret_password_required.value = false;
    secret_message_json.value = null;
    secret_message.value = '';
    secret_password_error_message.value = '';
}

onMounted(async () => {
    image_logo.src = '/images/branding.png';
    show_google_signin.value = !(await $user.is_google_signin());
    console.log('show google btn', show_google_signin.value)
});

watch(
    () => props.data_url,
    val => {
        reset_data();
        image_cache.src = val;
        img_subtitle1.value = isEmpty(val) ? 'none' : 'block';

        const file = data_url_to_file(val as string, 'some file')
        show_share_btn.value = false; //navigator.canShare && navigator.canShare({ files: [file] });
    }
)

watch(
    secret_message_json,
    val => {
        if (!isEmpty(val.m)) {
            secret_message.value = val.m;
        }
        else {
            decrypt_message();
        }
    }
)
</script>

<style>
.canvas-form {
    width: v-bind('props.width')
}

.canvas-form textarea {
    width: 100% !important;
    padding: 10px;
}

.canvas-form .canvas {
    width: v-bind('props.width');
}

.canvas-form .q-img__content .text-subtitle1 {
    width: v-bind('props.width');
    display: v-bind('img_subtitle1');
    background: rgba(0, 0, 0, 0.6);
}
</style>
