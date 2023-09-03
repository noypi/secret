import { Ref, ref, toValue, watchEffect } from "vue";
import { isEmpty, merge, pick } from 'lodash';
import { Metadata } from "trystero";
import { nanoid } from 'nanoid';

import { ChatBasics, RoomItem } from "src/stores/chat";
import { ChatFile, ChatMessage, ChatUser } from "src/models/chat";


export interface SharedFile {
    file: ChatFile;
    msg_id: string,
}

export interface SharedFiles {
    [file_id: string]: SharedFile
}

export interface UseFileSharingResult {
    send_msg_file: (blob: Blob, msg_id: string, peer_ids: string[] | null, file: ChatFile) => Promise<void>
}


export function useFileSharing(room_item: RoomItem, chat_basics: ChatBasics, my_detail: Ref<ChatUser>): UseFileSharingResult {

    const {
        peer_handlers,
    } = room_item;

    watchEffect(async () => {
        const room = toValue(room_item.room);
        if (isEmpty(room)) {
            return;
        }

        const [send_file, on_file, on_progress] =
            peer_handlers.add_sender_and_getter('file');

        const [send_request, on_request] =
            peer_handlers.add_sender_and_getter('request_file');

        on_request(async (data: any, peer_id: string) => {
            //console.log('on request', { data })
            const msg = chat_basics.get_message(data.msg_id);
            const file = <ChatFile>msg?.files?.find(file => file.id === data.file_id);
            const blob = await fetch(<string>file.url)
                .then(res => res.blob());
            await send_file(blob, [peer_id], {
                msg_id: msg._id,
                id: file.id,
                ...pick(file, ['name', 'size', 'type']),
                url: ''
            });
        });

        on_file((data, peer_id, metadata: any) => {
            console.log('on_file', { data, metadata });
            const blob = new Blob([data as Buffer]);
            chat_basics.update_message_file(
                metadata.msg_id,
                metadata.id,
                {
                    id: metadata.id,
                    ...pick(metadata, ['name', 'size', 'type', 'url']),
                    progress: 100,
                    blob,
                    url: URL.createObjectURL(blob)
                }
            )
        });

        on_progress(async (percent: number, peer_id: string, metadata?: any) => {
            //console.log('on_progress', { percent, metadata });
            const progress = Math.floor(percent * 100);
            if ((progress % 10) !== 0) {
                return;
            }

            await new Promise((resolve) => {
                chat_basics.update_message_file(
                    metadata.msg_id,
                    metadata.id,
                    {
                        id: metadata.id,
                        ...pick(metadata, ['name', 'size', 'type', 'url']),
                        progress,
                    }
                )
                resolve(0);
            });

        })

    });

    async function send_msg_file(blob: Blob, msg_id: string, peer_ids: string[] | null, file: ChatFile) {
        //console.log('send_msg_file', { blob, msg_id, file, peer_ids });
        const [send] = room_item.peer_handlers.get_sender_and_getter('file');
        await send(blob, peer_ids, {
            msg_id,
            id: file.id,
            ...pick(file, ['name', 'size', 'type']),
            url: ''
        });

    }

    return { send_msg_file };
}
