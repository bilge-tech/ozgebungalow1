// Sadece fotoğraflar değiştiğinde çalıştırılır. Orijinaller korunur.
const fs = require('node:fs');
const sharp = require('sharp');
process.chdir(__dirname + '/..');

async function generate() {
    fs.mkdirSync('images', {recursive: true});
    const photos = fs.readdirSync('.').filter(name =>
        /^(galeri\d+|standart\d+|ranza\d+|yoga\d+)\.webp$|\.jpe?g$|^olimpos\.png$/.test(name));
    let before = 0, after = 0;
    for (const name of photos) {
        const source = sharp(name);
        const {width, height, orientation} = await source.metadata();
        const maxWidth = orientation >= 5 ? height : width;
        const hero = name === 'hakkimizda.jpg';
        const widths = hero ? [960, 1600, 2560] : [800, 1600];
        const stem = name.split('.')[0];
        const bytes = fs.statSync(name).size;
        before += bytes;
        for (const w of widths) {
            const out = 'images/' + stem + '-' + w + '.webp';
            const result = await source.clone().rotate().resize({width:w, withoutEnlargement:true})
                .webp({quality: hero ? 88 : 85, effort: 5}).toFile(out);
            if (w === widths[0]) after += Math.min(bytes, result.size);
            if (result.size >= bytes || maxWidth <= w) {
                if (result.size >= bytes) fs.unlinkSync(out);
                break;
            }
        }
    }
    console.log({photos:photos.length, before, after});
}
generate().catch(error => { console.error(error); process.exitCode = 1; });
