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
                         label="Write your message (save photos to Google drive before sharing)"
                         v-model="message"
                         filled
                         type="textarea"
                         @update:model-value="message => emits('update:message', message as string)" />

                <div class="q-mt-sm q-gutter-x-md">
                    <q-btn v-if="show_download_btn"
                           class=""
                           round
                           color="brown-5"
                           icon="download"
                           @click="on_download" />
                    <q-btn class=""
                           round
                           color="secondary"
                           icon="save"
                           :disable="disable_save_btn"
                           @click="on_save" />
                    <q-btn class=""
                           round
                           color="primary"
                           icon="share"
                           :disable="disable_share_btn"
                           @click="on_share" />
                    <q-btn v-if="isReady && show_google_signin"
                           class=""
                           square
                           color="deep-orange"
                           icon="eva-google-outline"
                           label="google signin"
                           @click="login" />

                </div>
            </div>

            <canvas ref="canvas"
                    class="canvas full-width"
                    crossOrigin="Anonymous"></canvas>
        </div>
        <img ref="image_cache"
             style="display:none"
             :onload="on_load_image_cache"
             src="https://drive.google.com/uc?id=1JO8HJ4Otf_qumnar11ynz2jGzEDxwKf1&export=download" />
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, toValue, watch } from 'vue';
import { isEmpty, debounce, get } from 'lodash';
import { base64_u8 } from 'src/lib/helpers';
import { useUserStore } from 'src/stores/user';
import { useHideMessage } from 'src/features/hide_message';
import { useReadSecretMessage } from 'src/features/read_secret_message';
import { useDecryptMessage } from 'src/features/decrypt_message';
import { useGoogleSignin } from 'src/features/google_signin';

const props = defineProps({
    data_url: String,
    width: String,
    file_id: String,
})

export interface DownloadEventParams {
    data_url: string;
    filename: string;
}

export interface ShareEventParams {
    file_id: string;
    filename: string;
}

export interface SaveEventParams {
    filename: string;
    file_id: string;
}

const emits = defineEmits<{
    (e: 'update:password', password: string): void
    (e: 'update:title', title: string): void
    (e: 'update:message', message: string): void
    (e: 'share', share: ShareEventParams): void
    (e: 'save', save: SaveEventParams): void
    (e: 'download', download: DownloadEventParams): void
}>()

const $user = useUserStore();

const google_file_id = ref(props.file_id as string);

const is_edit = ref(false);
const is_pwd = ref(true);
const show_download_btn = ref(true);
const { is_google_signedin, login, isReady } = useGoogleSignin(props.data_url);
const show_google_signin = computed(() => !is_google_signedin.value);
const disable_save_btn = computed(() => !is_google_signedin.value);
const disable_share_btn = computed(() => !is_google_signedin.value);

const canvas = ref(null);
const title = ref('');
const message = ref('');
const password = ref('');
const { inject_message } = useHideMessage(message, password);
const { secret_message_json, try_read_message } = useReadSecretMessage();
const secret_password_required = computed(() => !isEmpty(secret_message_json.value?.e));
const { secret_message, secret_password_error_message } = useDecryptMessage(secret_message_json, password);

const image_cache: any = ref(null);

const image_logo = new Image();
const img_subtitle1 = ref('none');


const debounce_decrypt_message = debounce(decrypt_message, 500);

function embed_logo(ctx) {
    ctx.drawImage(
        image_logo,
        10, 0, image_logo.width, image_logo.height
    )
}

function on_load_image_cache() {
    const ctx = canvas.value.getContext('2d', { willReadFrequently: true });

    canvas.value.height = image_cache.value.height;
    canvas.value.width = image_cache.value.width;
    ctx.drawImage(
        image_cache.value,
        0, 0, image_cache.value.width, image_cache.value.height
    );

    try_read_message(get_canvas_data(ctx));

    if (isEmpty(secret_message_json.value)) {
        embed_logo(ctx);
    }
}

async function on_download() {
    const u8 = await inject_message(get_canvas_data());
    emits('download', {
        filename: title.value,
        data_url: 'data:image/png;base64,' + base64_u8(u8)
    })
}

async function on_share() {
    emits('share', {
        file_id: google_file_id.value,
        filename: title.value
    });
}

async function on_save() {
    const u8 = await inject_message(get_canvas_data());

    const response = await $user.drive_upload_png_file({
        filename: title.value,
        content: u8
    });

    google_file_id.value = get(response, 'data.id');

    emits('save', {
        filename: title.value,
        file_id: google_file_id.value
    });

}

function get_canvas_data(context) {
    const ctx = !context
        ? canvas.value.getContext('2d', { willReadFrequently: true })
        : context;

    const image_data = ctx.getImageData(
        0, 0, canvas.value.width, canvas.value.height
    );

    return image_data.data
}


function reset_data() {
    is_edit.value = false;
    password.value = '';
    message.value = '';
    title.value = '';
    google_file_id.value = '';

    secret_password_required.value = false;
    secret_message_json.value = null;
    secret_message.value = '';
    secret_password_error_message.value = '';
}

onMounted(async () => {
    image_logo.src = '/images/branding.png';
    await ensure_buttons();
    //image_cache.value.crossOrigin = "Anonymous";
    //image_cache.value.setAttribute('crossOrigin', '');

});

watch(
    google_file_id,
    val => {
        if (isEmpty(google_file_id.value)) {
            return;
        }

        disable_share_btn.value = false;
    }
)

watch(
    () => props.data_url,
    async val => {
        console.log('data_url changed', { data_url: props.data_url })
        reset_data();
        //image_cache.value.src = val;
        img_subtitle1.value = isEmpty(val) ? 'none' : 'block';
        await ensure_buttons();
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
