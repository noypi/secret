<template>
    <div v-if="!isEmpty(secret_message_json?.e) || !isEmpty(secret_message_json?.m)"
         style="text-align: center"
         class="q-ml-md text-orange text-body1 text-weight-medium full-width">
        <span>Secret Message Detected</span>
    </div>

    <div class="canvas-form relative-position no-wrap q-mt-sm">
        <div class="q-img__content">
            <div v-if="!is_edit && !isEmpty(props.dataUrl)"
                 :class="reveal_photo ? 'bg-transparent' : ''"
                 class="full-width">
                <div class="full-width q-mb-lg q-pb-md">
                    <div class="absolute-right q-pa-sm">
                        <q-btn round
                               v-if="!reveal_photo"
                               class="q-mr-sm"
                               color="orange"
                               :icon="matEdit"
                               @click="is_edit = !is_edit" />
                        <q-btn round
                               :color="reveal_photo ? 'gray' : 'green'"
                               :icon="!reveal_photo ? matVisibility : matVisibilityOff"
                               @click="reveal_photo = !reveal_photo" />
                    </div>

                </div>
                <div v-if="secret_password_required && !reveal_photo"
                     class="q-mt-lg">
                    <q-input input-class="text-white text-h6"
                             label-color="orange"
                             label="Password Required"
                             v-model="password"
                             :error="!isEmpty(secret_password_error_message)"
                             :error-message="secret_password_error_message"
                             :type="is_pwd ? 'password' : 'text'"
                             class="">
                        <template v-slot:prepend>
                            <q-icon :name="is_pwd ? matVisibility : matVisibilityOff"
                                    color="orange"
                                    @click="is_pwd = !is_pwd" />
                        </template>
                    </q-input>
                    <q-btn v-if="!isEmpty(props.fileId)"
                           class="q-mt-md"
                           color="primary"
                           :href="`https://drive.google.com/uc?id=${props.fileId}&export=download`"
                           target="_blank"
                           :icon="matSave"
                           label="Save" />
                </div>
                <div v-if="!isEmpty(secret_message) && !reveal_photo"
                     class="q-ml-lg full-width">
                    <q-btn v-if="!isEmpty(secret_message_raw.i) && isEmpty(secret_password_error_message)"
                           class="text-h5 text-orange"
                           :icon="matChat"
                           @click="on_enter_chat_room">
                        Join Secret Room
                    </q-btn>
                    <q-input class=""
                             input-class="text-subtitle1 text-white"
                             label-color="orange"
                             label="Secret Message"
                             filled
                             type="textarea"
                             v-model="secret_message"
                             readonly />

                    <ActionButtons :google_login="google_login"
                                   :on_share="on_share"
                                   :on_save="on_save"
                                   :on_download="on_download"
                                   :save_btn_loading="save_btn_loading"
                                   :google_signin_ready="google_signin_ready"
                                   :show_download_btn="show_download_btn"
                                   :show_google_signin="show_google_signin"
                                   :disable_share_btn="disable_share_btn"
                                   :disable_save_btn="disable_save_btn" />
                </div>
            </div>

            <div v-if="is_edit"
                 :class="reveal_photo ? ' bg-transparent' : ''"
                 class="row text-subtitle1 full-width text-orange">

                <div class="absolute-right q-ma-sm col">
                    <q-btn round
                           v-if="!reveal_photo"
                           color="orange"
                           class="q-mr-sm"
                           :icon="matEmail"
                           @click="is_edit = !is_edit" />
                    <q-btn round
                           :color="reveal_photo ? 'gray' : 'green'"
                           :icon="!reveal_photo ? matVisibility : matVisibilityOff"
                           @click="reveal_photo = !reveal_photo" />
                </div>
                <div v-if="!reveal_photo">
                    <div class="q-mt-lg">
                        <q-input input-class="col text-white text-h8"
                                 label-color="orange"
                                 label="Title"
                                 v-model="title"
                                 @update:model-value="title => emits('update:title', title as string)"
                                 class="">
                            <template v-slot:prepend>
                                <q-icon :name="matEdit" />
                            </template>
                        </q-input>
                    </div>

                    <q-input input-class="text-white text-h6"
                             label-color="orange"
                             label="Password"
                             v-model="password"
                             @update:model-value="password => emits('update:password', password as string)"
                             :type="is_pwd ? 'password' : 'text'"
                             class="">
                        <template v-slot:prepend>
                            <q-icon :name="is_pwd ? matVisibility : matVisibilityOff"
                                    color="orange"
                                    @click="is_pwd = !is_pwd" />
                        </template>
                    </q-input>

                    <q-input input-class="text-white text-weight-medium text-h6"
                             label-color="orange"
                             label="Write your message"
                             v-model="message"
                             filled
                             type="textarea"
                             @update:model-value="message => emits('update:message', message as string)" />

                    <ActionButtons :google_login="google_login"
                                   :on_share="on_share"
                                   :on_save="on_save"
                                   :on_download="on_download"
                                   :save_btn_loading="save_btn_loading"
                                   :google_signin_ready="google_signin_ready"
                                   :show_download_btn="show_download_btn"
                                   :show_google_signin="show_google_signin"
                                   :disable_share_btn="disable_share_btn"
                                   :disable_save_btn="disable_save_btn" />
                </div>
            </div>

            <canvas ref="canvas"
                    class="canvas fit">
            </canvas>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, toValue, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { nanoid } from 'nanoid';
import { matSave, matEmail, matChat, matDownload, matVisibility, matVisibilityOff, matEdit } from '@quasar/extras/material-icons';
import { evaGoogleOutline } from '@quasar/extras/eva-icons';
import { isEmpty, debounce, get } from 'lodash';
import ActionButtons from './ActionButtons.vue';
import { base64_u8 } from 'src/lib/helpers';
import { useUserStore } from 'src/stores/user';
import {
    useHideMessage,
    useReadSecretMessage,
    useGoogleSignin,
    useImageCache
} from 'src/features';
import { useGoogleStore } from 'src/stores/google';
import { useChatStore } from 'src/stores/chat';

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

const props = defineProps<{
    dataUrl: string,
    width?: string,
    fileId?: string,
    title: string,
    message: string,
    password: string,
    imgDirectLink?: string
}>();

const $user = useUserStore();
const $google = useGoogleStore();
const $router = useRouter();
const $chat = useChatStore();

const save_btn_loading = ref(false);
const google_file_id = ref(props.fileId as string);

const is_edit = ref(false);
const is_pwd = ref(true);
const show_download_btn = ref(true);
const { is_google_signedin, google_login, google_signin_ready } =
    useGoogleSignin();

const canvas = ref(null);
const title = ref(props.title);
const message = ref(props.message);
const password = ref(props.password);

const { inject_message } = useHideMessage(
    computed(() => JSON.stringify({
        s: toValue(message),
        t: toValue(title),
        i: nanoid()
    })),
    password
);
const {
    secret_message_json,
    secret_message,
    secret_message_raw,
    secret_password_error_message,
    try_read_message
} = useReadSecretMessage(password);

const secret_password_required = ref(!isEmpty(toValue(secret_message_json)?.e));
const show_google_signin = ref(!is_google_signedin.value);
const disable_save_btn = ref(!is_google_signedin.value);
const disable_share_btn = ref(isEmpty(google_file_id.value));
const reveal_photo = ref(false);

const {
    image_cache
} = useImageCache({
    canvas,
    on_load: async (ctx) => {
        await try_read_message(get_canvas_data(ctx).data);
        if (isEmpty(secret_message_json.value)) {
            embed_logo(ctx);
        }
        else if (!isEmpty(secret_message)) {
            message.value = secret_message.value;
        }

        // when there is no message, show edit mode
        is_edit.value = isEmpty(google_file_id.value)
            && isEmpty(secret_message.value)
            && (isEmpty(secret_message_json.value?.e || secret_message_json.value?.m));
    }
})

const image_logo = new Image();
const img_subtitle1 = ref('none');

function embed_logo(ctx) {
    ctx.drawImage(
        image_logo,
        10, 0, image_logo.width, image_logo.height
    )
}

async function on_enter_chat_room() {
    const room_id = secret_message_raw.value.i;
    const room_name = secret_message_raw.value.t;
    await $chat.add_room({
        id: room_id,
        password: password.value,
    });

    //console.log('fileId gid', google_file_id.value)

    const avatar = await fetch(image_cache.src)
        .then(res => res.blob())
        .then(blob => URL.createObjectURL(blob));
    $chat.set_room_detail({
        roomName: room_name,
        avatar,
        roomId: room_id,
        google_id: toValue(google_file_id),
        users: []
    })
    $router.push('/chat');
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
    save_btn_loading.value = true;

    const u8 = await inject_message(get_canvas_data());

    const response = await $google.drive_upload_png_file({
        filename: title.value,
        content: u8
    });

    save_btn_loading.value = false;

    google_file_id.value = get(response, 'data.id');

    emits('save', {
        filename: title.value,
        file_id: google_file_id.value
    });

}

function get_canvas_data(context?: any) {
    const ctx = !context
        ? canvas.value.getContext('2d', { willReadFrequently: true })
        : context;

    const image_data = ctx.getImageData(
        0, 0, canvas.value.width, canvas.value.height
    );

    return image_data;
}

onMounted(async () => {
    image_logo.src = '/images/branding.png';

});

watch(
    secret_message_raw,
    val => {
        if (!isEmpty(val?.t)) {
            title.value = val.t;
        }
    }
)

watch(
    secret_message,
    val => {
        if (!isEmpty(val)) {
            message.value = val;
        }
    }
);

watch(
    secret_message_json,
    val => {
        secret_password_required.value = !isEmpty(toValue(secret_message_json)?.e);
    }
);

watch(
    is_google_signedin,
    val => {
        show_google_signin.value = !is_google_signedin.value;
        disable_save_btn.value = !is_google_signedin.value;
    }
);

watch(
    google_file_id,
    val => {
        if (isEmpty(google_file_id.value)) {
            return;
        }

        disable_share_btn.value = false;
    }
);

watch(
    () => props.dataUrl,
    async val => {
        is_edit.value = true;
        image_cache.src = <string>val;
        img_subtitle1.value = isEmpty(val) ? 'none' : 'block';
    }
);
</script>

<style lang="sass" scoped>
.enter-chat
    text-decoration: underline
</style>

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
