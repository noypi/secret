import { defineStore } from 'pinia';
import { Ref, ref } from 'vue';
import { has, each } from 'lodash';
import { LocalStorage } from 'quasar';

interface KeysMap {
    [k: string]: Ref<any>
}

export const useStorageStore = defineStore('storage', () => {
    const keys = {} as KeysMap;

    each(LocalStorage.getAllKeys(), (k: string) => {
        keys[k] = ref(LocalStorage.getItem(k));
    });

    function ensure_key(key: string) {
        if (!has(keys, key)) {
            keys[key] = ref();
        }
    }

    function set(key: string, value: any) {
        LocalStorage.set(key, value);

        if (!has(keys, key)) {
            keys[key] = ref(value);
        }
        else {
            keys[key].value = value;
        }
    }

    function get(key: string): any {
        return LocalStorage.getItem(key);
    }

    function get_watch(key: string) {
        ensure_key(key);
        return keys[key];
    }

    function clear() {
        LocalStorage.clear();
        each(keys, (v: any, k: string) => keys[k].value = null);
    }

    function remove(key: string) {
        LocalStorage.remove(key);
        keys[key].value = null;
    }

    function value_of(key: string) {
        ensure_key(key);
        return keys[key];
    }

    return {
        get_watch, value_of, set, get, clear, remove
    }
});
