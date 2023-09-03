import { defineStore } from 'pinia';
import { isEmpty } from 'lodash';
import { useStorageStore } from './storage';
import { GOOGLE_USER_INFO_KEY, GUserInfo, useGoogleStore } from './google';
import { revokeAccessToken } from 'vue3-google-signin';

const $store = useStorageStore();
const $google = useGoogleStore();


export const useUserStore = defineStore('user', {
    state: () => ({
        pwa_prompt: null,
        pwa_display_mode: '',
        pwa_choice: '',
        show_header: true,

        show_main_menu: false,
        show_alert: false,
        alert_header: '',
        alert_content: '',
    }),

    getters: {
        has_prompt(state) {
            return state.pwa_prompt !== null;
        },

        is_pwa(state) {
            return state.pwa_display_mode === 'standalone' || state.pwa_choice.outcome === 'accepted';
        },

        user_info() {
            return <GUserInfo>$google.user_info;
        },
    },

    actions: {

        toggle_main_menu() {
            this.show_main_menu = !this.show_main_menu;
        },

        set_alert({ header, content }) {
            this.alert_header = header;
            this.alert_content = content;
            this.show_alert = true;
        },

        set_show_header(b: boolean) {
            this.show_header = b;
            this.show_main_menu = false;
        },

        set_pwa_prompt(prompt: any) {
            this.pwa_prompt = prompt;
        },

        set_pwa_display_mode(mode: string) {
            this.pwa_display_mode = mode;
        },

        async prompt() {
            if (this.is_pwa) {
                return '';
            }

            this.pwa_choice = await this.pwa_prompt?.prompt();
            return this.pwa_choice;
        },

        logout() {
            const access_token = $google.access_token
            if (!isEmpty(access_token)) {
                revokeAccessToken(access_token);
            }
            $store.remove(GOOGLE_USER_INFO_KEY);
            this.set_show_header(true);
        },
    }
});
