import { Ref, ref, toValue, watch, watchEffect } from "vue";
import { RoomItem } from "src/stores/chat";
import { isEmpty } from 'lodash';
import { useChatPeerHandler } from "./useChatPeerHandler";
import { ChatMessage, ChatSender, ChatUser } from "src/models/chat";

export interface UseChatBasicsResult {
    messages: Ref<ChatMessage[]>;
    send_message: (data: ChatMessage) => void;
    touch_messages: () => void
}

export function useChatBasics(room_item: RoomItem, my_detail: Ref<ChatUser>): UseChatBasicsResult {

    const messages = ref([]) as Ref<ChatMessage[]>;

    watchEffect(() => {
        const me = toValue(my_detail);
        const room = toValue(room_item.room);
        if (isEmpty(room) || isEmpty(me)) {
            return;
        }

        console.log('initializing chat basics');

        const [send_message, on_message] = room_item.peer_handlers.add_sender_and_getter('message');
        on_message(on_message_handler);


        const [send_info, get_info] = room_item.peer_handlers.add_sender_and_getter('user_info');

        room.onPeerJoin((peer_id: string) => {
            const data = { ...me };
            console.log('on peer join', data);
            send_info(data);
        });

        get_info((data: any, peer_id: string) => {
            console.log('get_info', { data })
            room_item.set_peer_detail(data);
        })

    });

    function on_message_handler(raw_data: any, peer_id: string) {
        console.log('useChatBasics on_message', { raw_data })
        const data = raw_data;
        messages.value = [...messages.value, data];
    }

    function send_message(data: ChatMessage) {
        const [send] = room_item.peer_handlers.get_sender_and_getter('message');
        send(data);
        messages.value = [...messages.value, data];
        console.log('sent message', messages)
    }

    function touch_messages() {
        messages.value = [...messages.value];
    }

    return {
        messages,
        send_message,
        touch_messages,
    }

}
