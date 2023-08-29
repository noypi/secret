import { type Room, joinRoom } from 'trystero';
import { Ref, ref, toValue } from 'vue';
import { isEmpty } from 'lodash';

import { hash256 } from 'src/lib/crypto';

const q_app_id = hash256('secret.migraso.org-secret-message');

export function useJoinRoom(room_name: string) {
    const room = ref({}) as Ref<Room>;

    async function join() {
        const config = {
            appId: await q_app_id,
        }
        room.value = joinRoom(config, room_name);
    }

    return {
        room,
        join
    };
}
