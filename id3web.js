(() => {
  const sincro = (b, o) => ((b[o] & 0x7f) << 21) | ((b[o + 1] & 0x7f) << 14) | ((b[o + 2] & 0x7f) << 7) | (b[o + 3] & 0x7f);

  function texto(corpo) {
    if (!corpo.length) return '';
    const enc = corpo[0];
    let d = corpo.subarray(1);
    let rotulo = 'iso-8859-1';
    if (enc === 3) rotulo = 'utf-8';
    else if (enc === 2) rotulo = 'utf-16be';
    else if (enc === 1) {
      rotulo = 'utf-16le';
      if (d.length >= 2 && d[0] === 0xff && d[1] === 0xfe) d = d.subarray(2);
      else if (d.length >= 2 && d[0] === 0xfe && d[1] === 0xff) { d = d.subarray(2); rotulo = 'utf-16be'; }
    }
    return new TextDecoder(rotulo).decode(d).replace(/\0+$/, '').replace(/\0/g, ' / ').trim();
  }

  async function baixar(url, fim) {
    const r = await fetch(url, { headers: { Range: `bytes=0-${fim}` } });
    return new Uint8Array(await r.arrayBuffer());
  }

  window.infoMusicaWeb = async (url) => {
    const cab = await baixar(url, 9);
    if (cab.length < 10 || String.fromCharCode(cab[0], cab[1], cab[2]) !== 'ID3') return null;
    const ver = cab[3];
    const flags = cab[5];
    const tam = Math.min(sincro(cab, 6), 8 * 1024 * 1024);
    const tudo = await baixar(url, 10 + tam - 1);
    const buf = tudo.subarray(10, 10 + tam);
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);

    let pos = 0;
    if (flags & 0x40 && ver >= 3) pos += ver === 4 ? sincro(buf, 0) : dv.getUint32(0) + 4;
    const idLen = ver === 2 ? 3 : 4;
    const cabLen = ver === 2 ? 6 : 10;
    const out = {};
    while (pos + cabLen <= buf.length) {
      const id = String.fromCharCode(...buf.subarray(pos, pos + idLen));
      if (!/^[A-Z0-9]+$/.test(id)) break;
      let t;
      if (ver === 2) t = (buf[pos + 3] << 16) | (buf[pos + 4] << 8) | buf[pos + 5];
      else if (ver === 4) t = sincro(buf, pos + 4);
      else t = dv.getUint32(pos + 4);
      if (t <= 0 || pos + cabLen + t > buf.length) break;
      const corpo = buf.subarray(pos + cabLen, pos + cabLen + t);
      if (id === 'TIT2' || id === 'TT2') out.titulo = texto(corpo);
      else if (id === 'TPE1' || id === 'TP1') out.artista = texto(corpo);
      pos += cabLen + t;
    }
    return out.titulo ? { titulo: out.titulo, artista: out.artista || '' } : null;
  };
})();
