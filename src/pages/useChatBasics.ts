import { Ref, ref, toValue, watch, watchEffect } from "vue";
import { RoomItem } from "src/stores/chat";
import { useChatPeerHandler } from "./useChatPeerHandler";
import { ChatMessage, ChatUser } from "src/models/chat";

export interface useChatBasicsResult {
    messages: Ref<ChatMessage[]>
}

export function useChatBasics(room_item: RoomItem, my_detail: ChatUser) {

    const messages = ref([]) as Ref<ChatMessage[]>;

    watchEffect(() => {
        const room = toValue(room_item.room);
        if (!room) {
            return;
        }

        const [send_message, on_message] = room_item.peer_handlers.add_sender_and_getter('message');
        on_message(on_message_handler);


        const [send_info, get_info] = room_item.peer_handlers.add_sender_and_getter('user_info');

        room.onPeerJoin((peer_id: string) => {
            send_info({ info: my_detail });
        });

        get_info((data: any, peer_id: string) => {
            room_item.set_peer_detail(data);
        })

    });

    function on_message_handler(raw_data: any, peer_id: string) {
        const data = raw_data;
        messages.value = [...messages.value, data];
    }

    return {
        messages
    }

}
