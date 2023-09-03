import { defineStore } from 'pinia';
import { Ref, computed, ref, toValue, watchEffect } from 'vue';
import { type Room } from 'trystero';
import { merge, isEmpty } from 'lodash';

import { useJoinRoom } from 'src/features';
import { Peers, UseChatPeerHandlerResult, useChatPeerHandler } from 'src/features/useChatPeerHandler';
import { ChatFile, ChatMessage, ChatReaction, ChatReactionMsg, ChatRoom, ChatRoomDetail, ChatUser } from 'src/models/chat';
import { UseChatBasicsResult, useChatBasics } from 'src/features/useChatBasics';
import { hash256 } from 'src/lib/crypto';
import { LocalStorage } from 'quasar';
import { UseFileSharingResult, useFileSharing } from 'src/features/useFileSharing';
import { UseEmojiResult, useEmoji } from 'src/features/useEmoji';

export interface RoomItem {
    id: string;
    room: Ref<Room>;
    detail?: ChatRoom;
    peer_handlers: UseChatPeerHandlerResult;
    get_peer: (id: string) => ChatUser;
    peers: Ref<Peers>;
    set_peer_detail: (detail: ChatUser) => void;
    touch_rooms: () => void;
}

export interface AddRoomParams {
    id: string;
    password: string;
    detail?: ChatRoom;
}

export interface RoomSecret {
    password: string;
}

export interface Rooms {
    [id: string]: RoomItem
}

export type ChatBasics = UseChatBasicsResult;
export type ChatSharedFiles = UseFileSharingResult;
export type ChatRoomEmojis = UseEmojiResult;

export interface RoomMessages {
    [room_id: string]: ChatBasics
}

export interface RoomSharedFiles {
    [room_id: string]: ChatSharedFiles;
}

export interface RoomEmojis {
    [room_id: string]: ChatRoomEmojis;
}

const MY_DETAIL_KEY = '--cu';

export const useChatStore = defineStore('chat', () => {

    const my_detail = ref(LocalStorage.getItem(MY_DETAIL_KEY) ?? { _id: '', username: '', avatar: '' }) as Ref<ChatUser>;
    const rooms = ref({}) as Ref<Rooms>;
    const feat_messages = ref({}) as Ref<RoomMessages>;
    const feat_file_sharing = ref({}) as Ref<RoomSharedFiles>;
    const feat_emojis = ref({}) as Ref<RoomEmojis>;

    function set_my_detail(detail: ChatUser) {
        //console.log('detail', detail)
        my_detail.value = detail;
        LocalStorage.set(MY_DETAIL_KEY, detail);
    }

    async function add_room({ id, password, detail }: AddRoomParams) {
        const room_hash = await hash256(id + password);
        const { room, join } = useJoinRoom(
            room_hash,
            computed(() => toValue(my_detail)?._id),
            password
        );
        const peer_handlers = useChatPeerHandler(room);
        const secret = {
            password
        }

        const room_item = {
            id,
            peer_handlers,
            get_peer: peer_handlers.get_peer,
            peers: peer_handlers.peers,
            set_peer_detail: peer_handlers.set_detail,
            secret,
            touch_rooms,
            detail,
            room
        } as RoomItem;

        rooms.value[id] = room_item;

        // protocol
        const chat_basics_result = useChatBasics(room_item, my_detail);
        feat_messages.value = merge(feat_messages.value, { [id]: chat_basics_result });

        const file_sharing_result = useFileSharing(room_item, chat_basics_result, my_detail);
        feat_file_sharing.value = merge(feat_file_sharing.value, { [id]: file_sharing_result });

        const emojis_result = useEmoji(room_item, chat_basics_result);
        feat_emojis.value = merge(feat_emojis.value, { [id]: emojis_result });

        watchEffect(() => {
            const me = toValue(my_detail);
            !isEmpty(me) && join();
        });
    }

    function get_room_messages(room_id: string): ChatBasics {
        return feat_messages.value[room_id];
    }

    function get_room_shared_files(room_id: string): ChatSharedFiles {
        return feat_file_sharing.value[room_id];
    }

    function get_room_emojis(room_id: string): ChatRoomEmojis {
        return feat_emojis.value[room_id];
    }

    function send_message(room_id: string, data: ChatMessage) {
        //console.log('sending message', { room_id, data })
        const chat_basics = get_room_messages(room_id);
        chat_basics.send_message(data);
    }

    function last_message(room_id: string) {
        //console.log('sending message', { room_id, data })
        const chat_basics = get_room_messages(room_id);
        const messages = toValue(chat_basics.messages);
        return messages[messages.length - 1];
    }

    function send_emoji(room_id: string, data: ChatReactionMsg) {
        get_room_emojis(room_id).send_emoji(data);
    }

    function get_room_item(id: string): RoomItem {
        return rooms.value[id];
    }

    function set_room_detail(detail: ChatRoom) {
        const room_id = detail.roomId;
        const new_room_item = merge(rooms.value[room_id], { detail })
        rooms.value = merge(rooms.value, { [room_id]: new_room_item });
    }

    function leave(room_id: string) {
        const room = toValue(rooms.value[room_id].room);
        room?.leave();
        delete rooms.value[room_id];
        touch_rooms();
    }

    function touch_rooms() {
        rooms.value = { ...rooms.value };
    }

    return {
        my_detail,
        rooms,
        messages: feat_messages,
        shared_files: feat_file_sharing,

        send_message,
        send_emoji,
        set_my_detail,
        get_room_item,
        add_room,
        set_room_detail,
        leave,

        get_room_shared_files,
        get_room_messages,
        touch_rooms,
        last_message,
    }
});
