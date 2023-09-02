import { Ref, ref, toValue, watchEffect } from 'vue';
import { merge, has, isEmpty } from 'lodash';
import { ChatGetter, ChatProgress, ChatSender, ChatUser } from 'src/models/chat';
import { ChatBasics, RoomItem } from 'src/stores/chat';
import { Room } from 'trystero';

export interface Peers {
    [id: string]: ChatUser;
}

export interface UseChatPeerHandlerResult {
    peers: Ref<Peers>;
    get_peer: (id: string) => ChatUser;
    set_detail: (detail: ChatUser) => void;
    add_peer: (peer_id: string) => void;
    remove_peer: (peer_id: string) => void;

    // call internal only
    add_sender_and_getter: (name: string) => [ChatSender, ChatGetter, ChatProgress];
    get_sender_and_getter: (name: string) => [ChatSender, ChatGetter, ChatProgress];
}

export interface SendersAndGetters {
    [name: string]: [sender: ChatSender, getter: ChatGetter, progress: ChatProgress];
}

export function useChatPeerHandler(roomref: Ref<Room>) {

    const peers = ref({}) as Ref<Peers>;
    const senders_and_getters = ref({}) as Ref<SendersAndGetters>;

    watchEffect(() => {
        const room = toValue(roomref);
        if (isEmpty(room)) {
            return;
        }

        room.onPeerJoin(add_peer);
        room.onPeerLeave(remove_peer);
    })

    function get_peer(peer_id: string): ChatUser {
        console.log('peer_handlers peers=>', peers.value, { peer_id })
        return peers.value[peer_id];
    }

    function add_peer(peer_id: string) {
        peers.value = merge(peers.value, { [peer_id]: { leaved: false } });
    }

    function remove_peer(peer_id: string) {
        //const old = <Peers>toValue(peers);
        //delete old[peer_id];
        peers.value[peer_id].leaved = true;
    }

    function set_detail(detail: ChatUser) {
        const new_detail = merge(peers.value[detail._id], detail);
        peers.value = merge(peers.value, { [detail._id]: new_detail });
    }

    function add_sender_and_getter(name: string) {

        let tuple = senders_and_getters.value[name];
        if (!tuple) {
            tuple = roomref.value.makeAction(name);
            senders_and_getters.value = merge(senders_and_getters.value, { [name]: tuple });
        }

        return tuple;
    }

    function get_sender_and_getter(name: string) {
        return senders_and_getters.value[name];
    }

    return {
        peers,
        get_peer,
        set_detail,
        add_peer,
        remove_peer,
        add_sender_and_getter,
        get_sender_and_getter
    }
}
