// İlave ekran boyutları yalnızca kaynak dosyalardan üretilir.
const sharp = require('sharp');
process.chdir(__dirname + '/..');

async function generate() {
    for (const [source, widths, quality] of [
        ['hakkimizda.jpg', [768, 1280, 1440], 90],
        ['isletmesahipleri.jpeg', [480, 640, 1024], 88],
        ['standart1.webp', [1024], 88],
        ['ranza1.webp', [1024], 88],
    ]) {
        for (const width of widths) {
            await sharp(source).rotate().resize({width, withoutEnlargement: true})
                .webp({quality, effort:6})
                .toFile('images/' + source.split('.')[0] + '-' + width + '.webp');
        }
    }
    await sharp('logo.png').webp({lossless:true, effort:6}).toFile('icons/logo.webp');
    await sharp('villa-bilge-logo.png').resize(112,112)
        .webp({lossless:true, effort:6}).toFile('icons/villa-bilge-logo.webp');
}
generate().catch(error => { console.error(error); process.exitCode = 1; });
