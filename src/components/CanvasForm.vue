<template>
    <div class="canvas-form relative-position no-wrap q-mt-sm">
        <div class="q-img__content full-width">
            <div v-if="!is_edit"
                 class="text-subtitle1">
                <q-btn round
                       color="orange"
                       icon="edit"
                       @click="is_edit = !is_edit" />
            </div>

            <div v-if="is_edit"
                 class="text-subtitle1 full-width text-orange">

                <q-input input-class="text-white text-h6"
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
                         label="Write your message"
                         v-model="message"
                         filled
                         type="textarea"
                         @update:model-value="message => emits('update:message', message as string)" />

                <div class="q-mt-sm q-gutter-x-md">
                    <q-btn v-if="show_download_btn"
                           class=""
                           square
                           color="primary"
                           icon="download" />
                    <q-btn v-if="show_share_btn"
                           class=""
                           square
                           color="secondary"
                           icon="share" />
                </div>
            </div>

            <canvas ref="canvas"
                    class="canvas full-width"
                    crossOrigin="Anonymous"></canvas>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { isEmpty } from 'lodash';

const props = defineProps({
    data_url: String,
    width: String,
})

const emits = defineEmits<{
    (e: 'update:password', password: string): void
    (e: 'update:title', title: string): void
    (e: 'update:message', message: string): void
    (e: 'share'): void
    (e: 'download'): void
}>()

const is_edit = ref(false);
const is_pwd = ref(true);
const show_download_btn = ref(true);
const show_share_btn = ref(true);

const canvas = ref(null);
const title = ref('');
const password = ref('');
const message = ref('');

const image_cache = new Image();
image_cache.onload = on_load_image_cache;
const img_subtitle1 = ref('none');


function on_load_image_cache() {
    const ctx = canvas.value.getContext('2d');

    canvas.value.height = image_cache.height;
    canvas.value.width = image_cache.width;
    ctx.drawImage(
        image_cache,
        0, 0, image_cache.width, image_cache.height
    );

    ctx.font = '30px Comic Sans MS';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    const message_text = 'Hello worlds'
    ctx.fillText(message_text, 100, 30);
}

function on_focus(e) {
    console.log({ e }, e.type)

}

watch(
    () => props.data_url,
    val => {
        console.log('watch data url');
        image_cache.src = val;
        img_subtitle1.value = 'block';
    }
)
</script>

<style>
.canvas-form {
    width: v-bind('props.width')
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
