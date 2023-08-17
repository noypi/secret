const { describe, expect, it } = require('@jest/globals');

const { get_proto_writer } = require('./proto');

describe('write', () => {
    it('mounts without errors', async () => {
        const data = ArrayBuffer.from([0, 0, 0, 0, 0, 0, 0, 0])
        const writer = get_proto_writer(data).getWriter();
        await writer.write('s');
        writer.close();

    });
});
