<template>
    <q-layout view="hHh lpR fFf">
        <q-header bordered
                  v-model="$user.show_header"
                  class="bg-white text-white">
            <q-toolbar class="text-black">
                <q-btn flat
                       round
                       :icon="matMenu"
                       class=""
                       @click="$user.toggle_main_menu()" />
                <q-separator vertical
                             inset />
                <q-toolbar-title class="cursor-pointer"
                                 @click="$router.push('/')">
                    <q-avatar>
                        <img src="/icons/favicon-32x32.png"
                             style="width:30px;height:30px" />
                    </q-avatar>
                    <span class="text-subtitle2">secret.migraso.org</span>
                </q-toolbar-title>
                <q-btn v-if="is_google_signedin"
                       flat
                       round
                       :icon="symOutlinedGalleryThumbnail"
                       class=""
                       @click="$router.push('/gallery')" />
                <q-btn v-if="!is_google_signedin"
                       flat
                       round
                       :icon="matAccountCircle"
                       class=""
                       @click="on_user" />
                <q-btn v-else
                       flat
                       round
                       color="white">
                    <q-avatar size="25px">
                        <q-img :src="avatar" />
                    </q-avatar>
                    <q-menu auto-close>
                        <q-list style="min-width: 100px">
                            <template v-for="(menu_item, index) in avatar_menu_list"
                                      :key="index">
                                <q-item clickable
                                        @click="menu_item.click(menu_item)">
                                    <q-item-section>{{ menu_item.label }}</q-item-section>
                                </q-item>
                            </template>

                        </q-list>
                    </q-menu>
                </q-btn>

            </q-toolbar>
        </q-header>

        <q-drawer v-model="$user.show_main_menu"
                  side="left"
                  bordered>
            <q-scroll-area class="fit">
                <q-list>

                    <template v-for="(menu_item, index) in menu_list"
                              :key="index">
                        <q-item clickable
                                @click="menu_item.click(menu_item)"
                                :active="$route.path == menu_item.route"
                                v-ripple>
                            <q-item-section avatar>
                                <q-icon :name="menu_item.icon" />
                            </q-item-section>
                            <q-item-section>
                                {{ menu_item.label }}
                            </q-item-section>
                        </q-item>
                        <q-separator :key="'sep' + index"
                                     v-if="menu_item.separator" />
                    </template>

                    <q-separator />

                    <q-item v-if="!is_pwa && has_prompt">
                        <q-btn @click="$user.prompt()"
                               label="install" />
                    </q-item>

                </q-list>

                <div class="cursor-pointer text-subtitle2 absolute-bottom q-ml-md q-my-sm">
                    <a @click="$router.push('/privacy-policy')">
                        Privacy Policy
                        <div class="text-caption">(c) 2023 migraso.org</div>
                    </a>
                </div>
            </q-scroll-area>
        </q-drawer>

        <q-page-container>
            <router-view />
        </q-page-container>

        <q-dialog v-model="$user.show_alert">
            <q-card class="alert">
                <q-card-section>
                    <div class="text-h6">{{ $user.alert_header }}</div>
                </q-card-section>

                <q-card-section class="q-pt-none">
                    {{ $user.alert_content }}
                </q-card-section>

                <q-card-actions align="right">
                    <q-btn flat
                           label="OK"
                           color="primary"
                           v-close-popup />
                </q-card-actions>
            </q-card>
        </q-dialog>

    </q-layout>
</template>


<script setup lang="ts">
import { Ref, computed, onMounted, ref, toValue, watch } from 'vue';
import { useRouter } from 'vue-router';
import { matMenu, matAccountCircle, matHelpOutline, matLogout, matSystemUpdateAlt } from '@quasar/extras/material-icons';
import { symOutlinedGalleryThumbnail } from '@quasar/extras/material-symbols-outlined';
import { mdiForumPlusOutline, mdiForum, mdiImageEditOutline } from '@quasar/extras/mdi-v7';

import { useUserStore } from 'src/stores/user';
import { useGoogleStore } from 'src/stores/google';
import { useGoogleSignin } from 'src/features';

interface MenuItem {
    label: string;
    icon?: string;
    route?: string;
    click: (item: MenuItem) => void;
    hide?: Ref<boolean>,
    separator?: boolean;
}

const $user = useUserStore();
const $google = useGoogleStore();
const $router = useRouter();

const {
    is_google_signedin,
    google_login,
    google_signin_ready
} = useGoogleSignin();

const is_pwa = computed(() => $user.is_pwa);
const has_prompt = computed(() => $user.has_prompt);
const avatar = computed(() =>
    toValue(is_google_signedin)
        ? get_avatar()
        : ''
);

const avatar_menu_list: MenuItem[] = [
    {
        label: 'Logout',
        click: $user.logout
    }
];

const menu_list = computed(() => [
    {
        label: 'Open or Create Room Key',
        icon: mdiImageEditOutline,
        route: '/create-key',
        click: default_menu_handler,
    },
    {
        label: 'Create a No-Photo Channel',
        icon: mdiForumPlusOutline,
        route: '/create-unnamed',
        click: default_menu_handler,
    },
    {
        label: 'Chat',
        icon: mdiForum,
        route: '/chat',
        click: default_menu_handler,
        separator: true,
    },
    {
        label: 'Gallery',
        icon: symOutlinedGalleryThumbnail,
        route: '/gallery',
        hide: computed(() => !toValue(is_google_signedin)),
        click: default_menu_handler,
    },
    {
        label: 'Guide',
        icon: matHelpOutline,
        route: '/guide',
        click: default_menu_handler,
    },
    {
        label: 'About',
        icon: matHelpOutline,
        route: '/about',
        click: default_menu_handler,
        separator: true
    },
    {
        label: 'Logout',
        icon: matLogout,
        click: $user.logout,
        hide: computed(() => !toValue(is_google_signedin)),
        separator: true
    }
].filter(v => !toValue(v.hide)));


function get_avatar() {
    const user_info = $user.user_info;
    return user_info?.picture ?? '';
}

function default_menu_handler(menu_item: MenuItem) {
    menu_item.route && $router.push(menu_item.route);
}

function on_user() {
    if (!toValue(is_google_signedin) && toValue(google_signin_ready)) {
        google_login();
        return;
    }
}

onMounted(async () => {
    try {
        await $google.update_token_info();
    } catch (e) {
        $user.logout();
    }
})
</script>

<style scoped lang="sass">
.alert
    min-width: 300px
</style>
