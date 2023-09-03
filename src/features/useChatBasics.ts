import { Ref, ref, toValue, watch, watchEffect } from "vue";
import { RoomItem } from "src/stores/chat";
import { pick, chain, values, keyBy, merge, isEmpty, indexOf, find } from 'lodash';
import { nanoid } from 'nanoid';
import { useChatPeerHandler } from "./useChatPeerHandler";
import { ChatFile, ChatMessage, ChatSender, ChatUser } from "src/models/chat";

export interface UseChatBasicsResult {
    messages: Ref<ChatMessage[]>;

    touch_messages: () => void;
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

        const [send_message, on_message] = room_item.peer_handlers.add_sender_and_getter('message');
        on_message(on_message_handler);


        const [send_info, get_info] = room_item.peer_handlers.add_sender_and_getter('user_info');

        room.onPeerJoin(async (peer_id: string) => {
            console.log('chat basics on join')
            const data = { ...me };
            await send_info(data);
        });

        room.onPeerLeave((peer_id: string) => {
            const peer = room_item.get_peer(peer_id);
            //console.log('chat basics on leave', { peer, peer_id })
            append_message({
                _id: nanoid(),
                timestamp_raw: +(new Date()),
                system: true,
                content: `${peer?.username} has leaved the room.`
            });
        })

        get_info(async (data: ChatUser, peer_id: string) => {
            data.avatar = await fetch(data.avatar)
                .then(res => res.blob())
                .then(blob => URL.createObjectURL(blob));
            room_item.set_peer_detail(data);

            append_message({
                _id: nanoid(),
                timestamp_raw: +(new Date()),
                system: true,
                content: `${data.username} has joined the room.`
            });

            await sync_messages_to_peer(peer_id);
        })

    });

    async function sync_messages_to_peer(peer_id: string) {
        console.log('on sync_messages_to_peer', { peer_id })
        const my_messages = messages.value.filter(
            msg =>
                msg.senderId === toValue(my_detail)._id
                || msg.senderId === peer_id
        );
        const [send_message, on_message] = room_item.peer_handlers.add_sender_and_getter('message');
        const [send_file] = room_item.peer_handlers.get_sender_and_getter('file');

        console.log('on peer join', { my_messages })

        for await (const msg of my_messages.splice(0, 100)) {
            const to_send = { ...msg };
            to_send.files = to_send.files?.map(file => ({ ...file, progress: 0, url: '' }));
            await send_message(to_send, [peer_id]);

            for await (const file of <ChatFile[]>msg.files) {
                if (file.type === 'audio/mp3') {
                    const blob = await fetch(<string>file.url)
                        .then(res => res.blob());

                    await send_file(blob, null, {
                        msg_id: msg._id,
                        id: file.id,
                        ...pick(file, ['name', 'size', 'type']),
                        url: ''
                    });
                }
            }
        }
    }

    function with_defaults(msg: ChatMessage) {
        return merge({ reactions: {} }, msg);
    }

    function on_message_handler(raw_data: any, peer_id: string) {
        //console.log('useChatBasics on_message', { raw_data })
        const data = raw_data;
        messages.value = [...messages.value, with_defaults(data)];
    }

    function send_message(data: ChatMessage) {
        //console.log('before use chat basics sending', { ...data })
        const [send] = room_item.peer_handlers.get_sender_and_getter('message');
        const msg = with_defaults(data);
        const files = msg?.files?.map((file: ChatFile) => ({ ...file, progress: 0, url: '' }));
        send({ ...msg, files });
        append_message(msg);
        //console.log('after use chat basics sending', { ...data })
    }

    function append_message(msg: ChatMessage) {
        messages.value = chain([...messages.value, with_defaults(msg)])
            .sortBy('timestamp_raw')
            .uniqBy('_id')
            .value();
    }

    function get_message(msg_id: string): ChatMessage {
        return find(messages.value, { _id: msg_id })
    }

    function update_message(msg_id: string, merge_obj: any) {
        return merge(get_message(msg_id), merge_obj);
    }

    function update_message_file(msg_id: string, file_id: string, merge_obj: any) {
        const msg = get_message(msg_id);
        msg.files = (msg.files ?? []);
        const files_map = merge(keyBy(msg.files, 'id'), { [file_id]: merge_obj });
        // clone file object, to ensure state is updated
        files_map[file_id] = { ...files_map[file_id] };
        msg.files = values(files_map);
        touch_messages();
        return msg;
    }

    function touch_messages() {
        messages.value = [...messages.value];
    }

    return {
        messages,

        touch_messages,
        send_message,
        append_message,
        get_message,
        update_message,
        update_message_file,
    }

}
