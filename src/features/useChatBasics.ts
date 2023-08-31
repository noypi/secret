import { Ref, ref, toValue, watch, watchEffect } from "vue";
import { RoomItem } from "src/stores/chat";
import { values, keyBy, merge, isEmpty, indexOf, find } from 'lodash';
import { useChatPeerHandler } from "./useChatPeerHandler";
import { ChatMessage, ChatSender, ChatUser } from "src/models/chat";

export interface UseChatBasicsResult {
    messages: Ref<ChatMessage[]>;

    send_message: (data: ChatMessage) => void;
    append_message: (msg: ChatMessage) => void;
    get_message: (msg_id: string) => ChatMessage;
    update_message: (msg_id: string, merge_obj: any) => ChatMessage;
    update_message_file: (msg_id: string, file_id: string, merge_obj: any) => ChatMessage;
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
        console.log('before use chat basics sending', { ...data })
        const [send] = room_item.peer_handlers.get_sender_and_getter('message');
        send(data);
        console.log('after use chat basics sending', { ...data })
    }

    function append_message(msg: ChatMessage) {
        messages.value = [...messages.value, msg];
    }

    function get_message(msg_id: string): ChatMessage {
        return find(messages.value, { _id: msg_id })
    }

    function update_message(msg_id: string, merge_obj: any) {
        return merge(get_message(msg_id), merge_obj);
    }

    function update_message_file(msg_id: string, file_id: string, merge_obj: any) {
        const msg = get_message(msg_id);
        msg.files = values(
            merge(keyBy(msg.files, 'id'), { [file_id]: merge_obj })
        );
        return msg;
    }

    return {
        messages,
        send_message,
        append_message,
        get_message,
        update_message,
        update_message_file,
    }

}
