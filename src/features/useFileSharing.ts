import { Ref, ref, toValue, watchEffect } from "vue";
import { isEmpty, merge, pick } from 'lodash';
import { Metadata } from "trystero";
import { nanoid } from 'nanoid';

import { ChatBasics, RoomItem } from "src/stores/chat";
import { ChatFile, ChatMessage } from "src/models/chat";


export interface SharedFile {
    file: ChatFile;
    msg_id: string,
}

export interface SharedFiles {
    [file_id: string]: SharedFile
}

export interface UseFileSharingResult {
    send_msg_file: (msg_id: string, file: ChatFile) => void;
}


export function useFileSharing(room_item: RoomItem, chat_basics: ChatBasics): UseFileSharingResult {

    watchEffect(() => {
        const room = toValue(room_item.room);
        if (isEmpty(room)) {
            return;
        }

        const peer_handlers = room_item.peer_handlers;

        const [send_file, on_file, on_progress] =
            peer_handlers.add_sender_and_getter('file');

        on_file((data: ChatMessage | Buffer | Blob, peer_id: string, metadata?: any) => {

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

        on_progress((percent: number, peer_id: string, metadata?: any) => {

            console.log('on_progress', { percent, metadata });

            const progress = Math.floor(percent * 100);
            chat_basics.update_message_file(
                metadata.msg_id,
                metadata.id,
                {
                    id: metadata.id,
                    ...pick(metadata, ['name', 'size', 'type', 'url']),
                    progress,

                }
            )
        })

    });

    function send_msg_file(msg_id: string, file: ChatFile) {
        console.log('send_msg_file', { msg_id, file });
        const [send] = room_item.peer_handlers.get_sender_and_getter('file');
        send(file.blob, null, {
            msg_id,
            id: nanoid(),
            ...pick(file, ['name', 'size', 'type', 'url'])
        })
    }


    return {
        send_msg_file,
    };
}
