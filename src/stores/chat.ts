import { defineStore } from 'pinia';
import { Ref, ref } from 'vue';
import { type Room } from 'trystero';
import { merge } from 'lodash';

import { UseRoomHandlersResult, useJoinRoom, useRoomHandlers } from 'src/features';
import { Peers, UseChatPeerHandlerResult, useChatPeerHandler } from 'src/pages/useChatPeerHandler';
import { ChatMessage, ChatRoomDetail, ChatUser } from 'src/models/chat';
import { useChatBasics } from 'src/pages/useChatBasics';

export interface AddRoomParams {
    hash: string;
    id: string;
}

export interface RoomItem {
    room: Ref<Room>
    detail?: ChatRoomDetail
    peer_handlers: UseChatPeerHandlerResult,
    get_peer: (id: string) => ChatUser,
    peers: Ref<Peers>,
    set_peer_detail: (detail: ChatUser) => void;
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

    function add_room({ id, hash }: AddRoomParams) {
        const room = useJoinRoom(hash) as Ref<Room>;
        const peer_handlers = useChatPeerHandler(room);

        const room_item = {
            peer_handlers,
            get_peer: peer_handlers.get_peer,
            peers: peer_handlers.peers,
            set_peer_detail: peer_handlers.set_detail,
            room
        } as RoomItem;
        rooms.value = merge(rooms.value, { [id]: room_item });

        // protocol
        const messages = useChatBasics(room_item, my_detail.value);
        room_messages.value = merge(room_messages.value, { [id]: messages });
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
        rooms,
        messages: room_messages,
        set_my_detail,
        get_room_item,
        add_room,
        set_room_detail,
        leave
    }
});
