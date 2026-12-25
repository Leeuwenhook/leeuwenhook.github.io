// 用浏览器自己的画布缩放并转成 WebP，输出不带任何元数据。给两个截图脚本用。
// 画布导出的 WebP 会带一个色彩配置块（ICCP），按 RIFF 结构去掉它。
const strip = (file) => {
  const chunks = [];
  for (let at = 12; at < file.length; ) {
    const size = file.readUInt32LE(at + 4);
    const chunk = Buffer.from(file.subarray(at, at + 8 + size + (size % 2)));
    const type = chunk.toString('latin1', 0, 4);
    if (type === 'VP8X') chunk[8] &= ~0x2c; // 清掉 ICC、EXIF、XMP 标志位
    if (!['ICCP', 'EXIF', 'XMP '].includes(type)) chunks.push(chunk);
    at += chunk.length;
  }
  const body = Buffer.concat([Buffer.from('WEBP'), ...chunks]);
  const head = Buffer.alloc(8);
  head.write('RIFF');
  head.writeUInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
};

export async function webpEncoder(browser) {
  const canvas = await browser.newPage();
  return async (png, width, height) => {
    const url = await canvas.evaluate(async ({ data, width, height }) => {
      const img = new Image();
      img.src = data;
      await img.decode();
      const c = Object.assign(document.createElement('canvas'), { width, height });
      const ctx = c.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);
      return c.toDataURL('image/webp', 0.82);
    }, { data: `data:image/png;base64,${png.toString('base64')}`, width, height });
    return strip(Buffer.from(url.split(',')[1], 'base64'));
  };
}
