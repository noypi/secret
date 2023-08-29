import { defineStore } from 'pinia';
import { Ref, ref, toValue, watchEffect } from 'vue';
import { type Room } from 'trystero';
import { merge, isEmpty } from 'lodash';

import { useJoinRoom } from 'src/features';
import { Peers, UseChatPeerHandlerResult, useChatPeerHandler } from 'src/pages/useChatPeerHandler';
import { ChatMessage, ChatRoomDetail, ChatUser } from 'src/models/chat';
import { useChatBasics } from 'src/pages/useChatBasics';
import { hash256 } from 'src/lib/crypto';

export interface RoomItem {
    room: Ref<Room>
    detail?: ChatRoomDetail
    peer_handlers: UseChatPeerHandlerResult,
    get_peer: (id: string) => ChatUser,
    peers: Ref<Peers>,
    set_peer_detail: (detail: ChatUser) => void;
}

export interface AddRoomParams {
    id: string;
    password: string;
}

export interface RoomSecret {
    password: string;
}

export interface Rooms {
    [id: string]: RoomItem
}

export interface RoomMessages {
    [room_id: string]: Ref<ChatMessage[]>;
}

export const useChatStore = defineStore('chat', () => {

    const my_detail = ref({}) as Ref<ChatUser>;
    const rooms = ref({}) as Ref<Rooms>;
    const room_messages = ref({}) as Ref<RoomMessages>;

    function set_my_detail(detail: ChatUser) {
        my_detail.value = detail;
    }

    function add_room({ id, password }: AddRoomParams) {
        const { room, join } = useJoinRoom(id);
        const peer_handlers = useChatPeerHandler(room);
        const secret = {
            password
        }

        const room_item = {
            peer_handlers,
            get_peer: peer_handlers.get_peer,
            peers: peer_handlers.peers,
            set_peer_detail: peer_handlers.set_detail,
            secret,
            room
        } as RoomItem;
        rooms.value = merge(rooms.value, { [id]: room_item });

        // protocol
        const messages = useChatBasics(room_item, my_detail);
        room_messages.value = merge(room_messages.value, { [id]: messages });

        watchEffect(() => {
            const me = toValue(my_detail);
            !isEmpty(me) && join();
        });
    }

    function send_message(room_id: string, data: ChatMessage) {
        const [send] = toValue(rooms)[room_id].peer_handlers.get_sender_and_getter('message');
        send(data);
    }

    function get_room_item(id: string): RoomItem {
        return rooms.value[id];
    }

    function set_room_detail(room_id: string, detail: ChatRoomDetail) {
        const new_room_item = merge(rooms.value[room_id], { detail })
        rooms.value = merge(rooms.value, { [room_id]: new_room_item });
    }

    function leave(room_id: string) {
        rooms.value[room_id]?.room.value.leave();
    }

    return {
        my_detail,
        rooms,
        send_message,
        messages: room_messages,
        set_my_detail,
        get_room_item,
        add_room,
        set_room_detail,
        leave
    }
});
