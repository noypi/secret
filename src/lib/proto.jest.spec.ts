const { describe, expect, it } = require('@jest/globals');

const { get_proto, get_reader_iterator } = require('./proto');

describe('write', () => {
    it('can read written data', async () => {
        const EXPECTED = 'some very long string';
        const buffer = new ArrayBuffer((EXPECTED.length + 'saif\n\n\n'.length) * 8);

        const proto = get_proto(buffer, { mark_start: 'saif' });
        const writer = proto.get_stream_writer().getWriter();

        await writer.write(EXPECTED);
        writer.close();

        const reader = proto.get_stream_reader();
        expect(reader).toBeTruthy();

        let result = '';
        const iterator = get_reader_iterator(reader);
        for await (const chunk of iterator) {
            result += chunk;
        }
        expect(result).toBe(EXPECTED);

    });
});
