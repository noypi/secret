import { defineStore } from 'pinia';
import { Ref, ref, toValue, watchEffect } from 'vue';
import { type Room } from 'trystero';
import { merge, isEmpty } from 'lodash';

import { useJoinRoom } from 'src/features';
import { Peers, UseChatPeerHandlerResult, useChatPeerHandler } from 'src/features/useChatPeerHandler';
import { ChatFile, ChatMessage, ChatRoomDetail, ChatUser } from 'src/models/chat';
import { UseChatBasicsResult, useChatBasics } from 'src/features/useChatBasics';
import { hash256 } from 'src/lib/crypto';
import { LocalStorage } from 'quasar';
import { UseFileSharingResult, useFileSharing } from 'src/features/useFileSharing';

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

export type ChatBasics = UseChatBasicsResult;
export type ChatSharedFiles = UseFileSharingResult;

export interface RoomMessages {
    [room_id: string]: ChatBasics
}

export interface RoomSharedFiles {
    [room_id: string]: ChatSharedFiles;
}

const MY_DETAIL_KEY = '--cu';

export const useChatStore = defineStore('chat', () => {

    const my_detail = ref(LocalStorage.getItem(MY_DETAIL_KEY) ?? {}) as Ref<ChatUser>;
    const rooms = ref({}) as Ref<Rooms>;
    const room_messages = ref({}) as Ref<RoomMessages>;
    const shared_files = ref({}) as Ref<RoomSharedFiles>;

    function set_my_detail(detail: ChatUser) {
        my_detail.value = detail;
        LocalStorage.set(MY_DETAIL_KEY, detail);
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

        rooms.value[id] = room_item;

        // protocol
        const chat_basics_result = useChatBasics(room_item, my_detail);
        room_messages.value = merge(room_messages.value, { [id]: chat_basics_result });

        const file_sharing_result = useFileSharing(room_item, chat_basics_result);
        shared_files.value = merge(shared_files.value, { [id]: file_sharing_result });

        watchEffect(() => {
            const me = toValue(my_detail);
            !isEmpty(me) && join();
        });
    }

    function get_room_messages(room_id: string): ChatBasics {
        return room_messages.value[room_id];
    }

    function get_room_shared_files(room_id: string): ChatSharedFiles {
        return shared_files.value[room_id];
    }

    function send_message(room_id: string, data: ChatMessage) {
        console.log('sending message', { room_id, data })
        const chat_basics = get_room_messages(room_id);
        chat_basics.send_message(data);
    }

    function send_file(room_id: string, msg_id: string, file: ChatFile) {
        const shared_files = get_room_shared_files(room_id);
        shared_files.send_msg_file(msg_id, file);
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
        messages: room_messages,
        shared_files,

        send_file,
        send_message,
        set_my_detail,
        get_room_item,
        add_room,
        set_room_detail,
        leave,

        get_room_shared_files,
        get_room_messages,
    }
});
