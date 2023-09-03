import { type ActionSender, type ActionReceiver, type ActionProgress } from "trystero";

export type ChatSender = ActionSender<any>;
export type ChatGetter = ActionReceiver<any>;
export type ChatProgress = ActionProgress;

export type SendProgressCallback = (percent: number, peer_id: string) => void;

export interface ChatUser {
    _id: string;
    username: string;
    avatar: string;
    leaved?: boolean;
}

export interface ChatRoomDetail {
    roomName: string,
    avatar: string; //image url,
    users: ChatUser[]; // user ids
}

export interface ChatRoom extends ChatRoomDetail {
    roomId: string;
    google_id: string;
    lastMessage?: ChatMessage;
}

export interface ChatFile {
    id: string;
    name: string;  //'My File',
    size: number;  //67351,
    type: string;  //'png',
    audio?: boolean;  //true,
    duration?: number; //14.4,
    url?: string; //'https://firebasestorage.googleapis.com/...',
    preview?: string; //'data:image/png;base64,iVBORw0KGgoAA...',
    progress?: number; //88
    blob?: Blob;
}

export interface ChatReactionEmitsData {
    roomId: string;
    messageId: string;
    reaction: ChatReaction;
    remove: boolean | undefined;
}

export interface ChatActionEmitsData {
    roomId: string;
    action: { name: string, title: string };
}

export interface ChatDeleteMessageEmitsData {
    roomId: string;
    message: ChatMessage;
}

export interface ChatReaction {
    unicode: string;
}

export interface ChatReactionMsg extends ChatReaction {
    msg_id: string;
    user_id: string;
}

export interface ChatReactionMap {
    [emoji: string]: string[]; //example: 😁:['userid', 'userid']
}

export interface ChatMessage {
    _id: string,
    content: string;
    senderId?: string; // user id
    timestamp?: string; // example 'December 11, 2019 at 4:00:00 PM'
    timestamp_raw: number,
    seen?: boolean; // if seen or not
    indexId?: number,
    username?: string; //'John Doe',
    avatar?: string; // 'assets/imgs/doe.png',
    date?: string; //'13 November',
    system?: boolean;
    saved?: boolean;
    distributed?: boolean;
    deleted?: boolean;
    failure?: boolean;
    disableActions?: boolean;
    disableReactions?: boolean;
    files?: ChatFile[];
    reactions?: ChatReactionMap;
    replyMessage?: ChatMessage;
}

export interface ChatMessages {
    [message_id: string]: ChatMessages;
}

export interface SendMessageParam {
    content: string;
    files: ChatFile[];
    replyMessage: ChatMessage;
    roomId: string;
    usersTag: any;
}
