<template>
    <div class="">
        <div class="q-mt-sm q-gutter-x-md">
            <q-btn v-if="show_download_btn"
                   class=""
                   round
                   color="brown-5"
                   :icon="matDownload"
                   @click="props.on_download" />
            <q-btn class=""
                   round
                   :color="props.disable_save_btn ? 'gray' : 'secondary'"
                   :icon="matSave"
                   :loading="save_btn_loading"
                   :disable="props.disable_save_btn"
                   @click="props.on_save" />
            <q-btn class=""
                   round
                   :color="props.disable_share_btn ? 'gray' : 'primary'"
                   :icon="matShare"
                   :disable="props.disable_share_btn"
                   @click="props.on_share" />
            <q-btn v-if="props.google_signin_ready && props.show_google_signin"
                   class=""
                   square
                   color="deep-orange"
                   :icon="evaGoogleOutline"
                   label="google signin"
                   @click="props.google_login" />

        </div>
        <div v-if="show_google_signin"
             class="">Sign in to Google to save photo</div>
    </div>
</template>

<script setup lang="ts">
import { Ref, computed, onMounted, ref, toValue, watch, WatchSource } from 'vue';
import { matSave, matEmail, matShare, matDownload, matVisibility, matVisibilityOff, matEdit } from '@quasar/extras/material-icons';
import { evaGoogleOutline } from '@quasar/extras/eva-icons';
import { isEmpty, debounce, get } from 'lodash';

const props = defineProps({
    google_login: Function,
    on_share: Function,
    on_save: Function,
    on_download: Function,

    save_btn_loading: Boolean,
    google_signin_ready: Boolean,
    show_download_btn: Boolean,
    show_google_signin: Boolean,
    disable_share_btn: Boolean,
    disable_save_btn: Boolean,


})
</script>
