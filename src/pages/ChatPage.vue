<template>
    <div class="full-width"
         style="min-height: inherit;">
        <div v-if="show_channel_form"
             class="flex row full-width justify-center items-center">
            <q-card class="q-mt-lg q-px-sm">
                <q-card-actions align="right">
                    <q-btn label="Join"
                           @click="on_login_attempt" />
                </q-card-actions>
                <q-card-section>
                    <p class="text-subtitle1">You will never know if the password is correct or wrong.
                        <br />If wrong, you will be trapped in the wilderness.
                    </p>
                    <q-input v-model="channel_password_attempt"
                             :type="show_channel_password_attempt ? 'password' : 'text'"
                             label="What is the password?">
                        <template v-slot:prepend>
                            <q-icon :name="show_channel_password_attempt ? matVisibility : matVisibilityOff"
                                    color="orange"
                                    @click="show_channel_password_attempt = !show_channel_password_attempt" />
                        </template>
                    </q-input>
                </q-card-section>

            </q-card>
        </div>

        <div v-else-if="show_chat_user_form"
             class="flex row full-width justify-center items-center">
            <q-card class="q-mt-lg q-px-sm">
                <q-card-actions align="right">
                    <q-btn label="Save"
                           :disable="isEmpty(my_user_name)"
                           @click="on_my_detail" />
                </q-card-actions>
                <q-card-section>
                    <img ref="img_avatar_preview"
                         width="250">
                    <q-input v-model="my_user_name"
                             label="What is your name?">
                    </q-input>
                    <q-file v-model="my_avatar_file"
                            label="Your Avatar Photo"
                            @update:model-value="on_avatar_file" />
                </q-card-section>

            </q-card>
        </div>

        <vue-advanced-chat v-else
                           ref="adv_chat"
                           :height="$q.platform.is.mobile ? 'calc(100vh - 60px)' : $user.show_header ? 'calc(100vh - 55px)' : 'calc(100vh - 10px)'"
                           :current-user-id="my_user_id"
                           :rooms="rooms"
                           :rooms-loaded="true"
                           :messages="messages"
                           :messages-loaded="true"
                           :loading-rooms="false"
                           :load-first-room="false"
                           :show-add-room="true"
                           :room-actions="JSON.stringify(room_actions)"
                           :menu-actions="JSON.stringify(menu_actions)"
                           :message-actions="JSON.stringify(message_actions)"
                           @menu-action-handler="on_menu_action"
                           @room-action-handler="on_room_action"
                           @add-room="on_add_room"
                           @delete-message="on_delete_message"
                           @send-message-reaction="on_send_message_reaction"
                           @toggle-rooms-list="on_toggle_rooms_list"
                           @send-message="send_message($event.detail[0])"
                           @open-file="on_open_file"
                           @fetch-messages="fetch_message($event.detail[0])">
            <div slot="room-header2">
                <div class="text-h2">
                    welcome po!
                </div>
            </div>
            <div slot="room-options2">
                <q-btn flat
                       icon="share"
                       @click="on_share" />
            </div>
            <div slot="before-footer" />
        </vue-advanced-chat>
    </div>
</template>

<script setup lang="ts">
import { useQuasar } from 'quasar';
import { useRoute, useRouter } from 'vue-router';
import { ComputedRef, Ref, computed, onMounted, ref, toValue, watch } from 'vue';
import { nanoid } from 'nanoid';
import { get, merge, isEmpty } from 'lodash';
import moment from 'moment';
import { matVisibility, matVisibilityOff } from '@quasar/extras/material-icons';

import { useChatStore } from 'src/stores/chat';
import { ChatUser, ChatMessage, ChatRoom, SendMessageParam, ChatActionEmitsData, ChatReactionEmitsData, ChatDeleteMessageEmitsData, ChatFile } from 'src/models/chat';
import { useUserStore } from 'src/stores/user';

const $route = useRoute();
const $router = useRouter();
const $user = useUserStore();
const $chat = useChatStore();
const $q = useQuasar();

const adv_chat = ref();
const my_user_id = computed(() => toValue($chat.my_detail)?._id ?? '');
const my_user_name = ref(toValue($chat.my_detail)?.username ?? '');
const my_avatar_data_url = ref('');
const room_actions = ref([
    //{ name: 'share', title: 'Share' },
    { name: 'leave', title: 'Leave Room' },
]);
const menu_actions = ref([
    { name: 'change_profile', title: 'Change Profile' },
    { name: 'leave', title: 'Leave Room' }
]);
const message_actions = ref([
    { name: 'reply', title: 'Reply' },
]);

toValue($chat.my_detail)?.avatar
    && fetch(toValue($chat.my_detail)?.avatar)
        .then(res => res?.blob())
        .then(blob => URL.createObjectURL(blob))
        .then(url => my_avatar_data_url.value = url)

const my_avatar_file = ref(null);
const img_avatar_preview = ref(null);

const show_channel_form = ref(!isEmpty($route.params.channel_id));
const channel_password_attempt = ref('');
const show_channel_password_attempt = ref(false);

const change_profile = ref(false);
const show_chat_user_form = computed(() => isEmpty(toValue($chat.my_detail)?._id) || toValue(change_profile));

const rooms = computed(() => {
    const result = (
        Object.keys(toValue($chat.rooms))
            .filter(room_id => !isEmpty(toValue(toValue($chat.rooms)[room_id]?.detail)?.roomName))
            .map(room_id => ({
                roomId: room_id,
                ...format_room((toValue($chat.rooms)[room_id]?.detail ?? {})),
                users: Object.values(toValue($chat.get_room_item(room_id)?.peers ?? []))
                    .filter(user => !user.leaved)
                    .map(user => format_user({ ...user }))
            }))
    )
    return result;
})

const current_room = ref() as Ref<ChatRoom>;

const messages: ComputedRef<ChatMessage[]> = computed(() => {
    const room_id = toValue(current_room)?.roomId;
    const room_messages = $chat.get_room_messages(room_id);
    const res = (
        //toValue(toValue($chat.messages)[toValue(current_room)?.roomId]?.messages) ?? []
        toValue(room_messages?.messages ?? [])
            .map((msg: ChatMessage) => format_msg({ ...msg }))

    )
    //console.log('messages', { res })
    return res;
});

function format_room(room: ChatRoom) {
    //console.log('format_room', { room })
    const last_message = $chat.last_message(room.roomId);
    console.log({ last_message })
    if (last_message) {
        const timestamp = moment.duration(Date.now() - last_message.timestamp_raw).humanize();
        room.lastMessage = { ...last_message, timestamp };
    }

    return room;
}

function format_user(user: ChatUser) {
    //console.log('foramat -user', user)

    //console.log('rooms', { rooms: rooms.value })
    return user;
}

function format_msg(msg: ChatMessage) {
    const room_item = $chat.get_room_item(current_room.value.roomId);

    msg.timestamp = moment.duration(Date.now() - msg.timestamp_raw).humanize();
    //console.log('foramtted msg', msg)

    //console.log({ my_id: my_user_id.value })

    const peer = my_user_id.value === msg.senderId
        ? { avatar: my_avatar_data_url.value }
        : room_item.get_peer(msg.senderId);
    msg.avatar = peer?.avatar ?? '';

    return msg;
}

function on_login_attempt() {
    show_channel_form.value = false;
    const channel_id = (<string>$route.params.channel_id)?.replace('ch', '');
    //console.log('on_login_attempt', { channel_id })
    $chat.add_room({
        id: channel_id,
        password: toValue(channel_password_attempt),
        detail: {
            roomName: 'un-named-channel',
            avatar: '',
            roomId: channel_id,
            google_id: '',
            users: []
        }
    });

}

function on_avatar_file(file: File) {
    my_avatar_data_url.value = '';
    const reader = new FileReader();

    reader.readAsDataURL(file);
    reader.onload = (e) => {
        my_avatar_data_url.value = 'data:image/png;base64' + <string>reader.result;
        img_avatar_preview.value.src = my_avatar_data_url.value;
    }
}

function on_my_detail() {
    //console.log('my detail', $chat.my_detail)
    change_profile.value = false;
    $chat.set_my_detail({
        _id: nanoid(),
        username: my_user_name.value,
        avatar: my_avatar_data_url.value
    });
}

async function send_message(params: SendMessageParam) {
    const {
        content,
        roomId
    } = params;

    const msg_id = nanoid()
    const data = {
        _id: msg_id,
        senderId: my_user_id.value,
        timestamp: '',
        timestamp_raw: Date.now(),
        //seen: true,
        content,
    } as ChatMessage;

    const files = <ChatFile[]>[];
    for (const file of params.files ?? []) {
        const meta = {
            id: nanoid(),
            type: file.type,
            name: file.name,
            size: file.size,
            url: '',
        };

        files.push(merge(meta, { url: URL.createObjectURL(<Blob>file.blob), progress: 100 }));
    }

    data.files = files;
    $chat.send_message(roomId, { ...data });
    const shared_files = $chat.get_room_shared_files(roomId);
    for await (const file of files) {
        if (file.type === 'audio/mp3') {
            const blob = await fetch(<string>file.url)
                .then(res => res.blob());
            await shared_files.send_msg_file(blob, msg_id, null, file);
        }
    }
}

function on_add_room() {
    $router.push('/create-key');
}

function on_menu_action(evt) {
    const { roomId, action } = <ChatActionEmitsData>get(evt, 'detail.0');
    //console.log(evt, { roomId, action });

    const actions = {
        'change_profile': () => change_profile.value = true,
        'leave': () => {
            $user.set_show_header(true);
            $chat.leave(roomId);
        },
    };

    actions[action.name]();
}


function on_room_action(evt) {
    const { roomId, action } = <ChatActionEmitsData>get(evt, 'detail.0');
    //console.log(evt, { roomId, action });

    const actions = {
        'leave': () => $chat.leave(roomId),
    };

    actions[action.name]();
}


function on_delete_message(evt) {
    const { roomId, message } = <ChatDeleteMessageEmitsData>get(evt, 'detail.0');
    //console.log(evt, { roomId, message });
    alert('soon, under construction')
}

async function on_open_file(evt) {
    const { message, file } = get(evt, 'detail.0');

    const room_item = $chat.get_room_item(current_room.value.roomId);
    const [send_request_file] = room_item.peer_handlers.get_sender_and_getter('request_file');

    const actions = {
        ['retrieve']: () => {
            if (my_user_id.value !== message.senderId) {
                return send_request_file({ msg_id: message._id, file_id: file.file.id })
            }
        }
    };
    await actions[file.action]();
}

function on_send_message_reaction(evt) {
    const { roomId, messageId, reaction, remove } = <ChatReactionEmitsData>get(evt, 'detail.0');
    $chat.send_emoji(
        roomId,
        {
            msg_id: messageId,
            user_id: my_user_id.value,
            ...reaction
        }
    );
}

function fetch_message({ room, options }) {
    current_room.value = room;

    // room is being opened
    $user.set_show_header(false);
    //console.log('<warn>fetching messages...', { room });

    adv_chat.value.messagesLoaded = true;
    adv_chat.value.showLoader = false;
    adv_chat.value.loadingMoreMessages = false;
    adv_chat.value.loadingMessages = true;
}

function on_toggle_rooms_list(evt) {
    const is_open = get(evt, 'detail.0.opened');
    $user.set_show_header(is_open);
}

async function on_share() {
    const google_id = toValue(current_room)?.google_id;
    const share_url = google_id
        ? `https://secret.migraso.org/v/go${google_id}`
        : `https://secret.migraso.org/chat/ch${current_room.value.roomId}`

    navigator.clipboard.writeText('');
    navigator.share({
        title: '',
        url: share_url
    });
}

watch(
    rooms,
    val => {
        const rs = toValue(rooms)
    }
)

onMounted(() => {
    const is_supported_browser = $q.platform.is.chrome
        || $q.platform.is.firefox
        || $q.platform.is.edgeChromium;
    if (!is_supported_browser) {
        $user.set_alert({
            header: 'Unsupported Browser Detected',
            content: 'Open link using Google Chrome, or Firefox'
        });
    }

});
</script>
