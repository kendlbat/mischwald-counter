import { AprilTagFamily } from 'apriltag'
import tagConfig41h12 from 'apriltag/families/standard41h12.json' assert { type: 'json' };
import PDFDocument from "pdfkit";
import SVGtoPDF from "svg-to-pdfkit";
import blobStream from 'blob-stream';

function range(start: number, stop: number, step: number = 1) {
    return Array.from({ length: Math.ceil((stop - start) / step) }, (_, i) => i * step + start)
}

import { cards } from "../tag-read/src/lib/client/cards.ts";
import { CardType, SplitCardDirection } from '../tag-read/src/lib/client/enums.ts';

const family = new AprilTagFamily(tagConfig41h12);

function generateAprilSVG41h12(tagId: number, rotation: number = 0, size: number = 9): string {
    const data = family.render(tagId);
    const rects = data.map((row, rowIdx) => row.map((bit, colIdx) => bit === "b" ? `<rect x="${colIdx}" y="${rowIdx}" width="1" height="1" fill="#000000"/>` : "").join("")).join("\n");

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
    <svg width="${size}mm" height="${size}mm" viewBox="0 0 9 9" preserveAspectRatio="none" version="1.1" xmlns="http://www.w3.org/2000/svg">
    <g id="AprilTag${tagId}" transform="rotate(${rotation} 4.5 4.5)">
    <rect x="0" y="0" width="9" height="9" fill="#ffffff"/>
    <g>
    ${rects}
    </g></g></svg>
    `;
}

function generateDocumentWithTags(tags: { id: number; rotation: number; label: string }[], linkQr: string) {
    const doc = new PDFDocument({ size: "A4" });
    const tagSize = 9; // mm
    const marginX = 12; // mm
    const marginY = 14; // mm
    const gapX = 2; // mm - Gap between tags, both horizontally and vertically
    const gapY = 6; // Label is under the tag

    const tagsPerRow = Math.floor((210 - (2 * marginX)) / (tagSize + gapX));
    const tagsPerColumn = Math.floor((297 - (2 * marginY)) / (tagSize + gapY));

    const pagesNeeded = Math.ceil(tags.length / (tagsPerRow * tagsPerColumn));

    console.log(`Tags per row: ${tagsPerRow}, Tags per column: ${tagsPerColumn}, Pages needed: ${pagesNeeded + 1}`);

    for (let page = 0; page < pagesNeeded; page++) {
        if (page > 0) {
            doc.addPage();
        }

        for (let row = 0; row < tagsPerColumn; row++) {
            for (let col = 0; col < tagsPerRow; col++) {
                const tagIndex = page * tagsPerRow * tagsPerColumn + row * tagsPerRow + col;
                if (tagIndex >= tags.length) {
                    break;
                }
                const tag = tags[tagIndex]!!;
                const svg = generateAprilSVG41h12(tag.id, tag.rotation, tagSize);

                const x = marginX + col * (tagSize + gapX);
                const y = marginY + row * (tagSize + gapY);

                SVGtoPDF(doc, svg, x * 2.83465, y * 2.83465, { assumePt: false, width: tagSize * 2.83465, height: tagSize * 2.83465 });

                // Add label below the tag
                doc.fontSize(8).fillColor('black').text(tag.label, (x) * 2.83465, (y + tagSize) * 2.83465 + 1, {
                    width: tagSize * 2.83465,
                    align: 'center',
                });
            }
        }
    }

    doc.addPage();

    // Fill one page with link qr codes
    const linkQrSize = 32;
    const linkQrTextSize = 6;
    const linkQrMarginX = 22;
    const linkQrMarginY = 22;

    const linksPerRow = Math.floor((210 - (2 * linkQrMarginX)) / linkQrSize);
    const linksPerColumn = Math.floor((297 - (2 * linkQrMarginY)) / (linkQrSize + linkQrTextSize));

    for (let row = 0; row < linksPerColumn; row++) {
        for (let col = 0; col < linksPerRow; col++) {
            const x = linkQrMarginX + col * linkQrSize;
            const y = linkQrMarginY + row * (linkQrSize + linkQrTextSize);

            SVGtoPDF(doc, linkQr, x * 2.83465, y * 2.83465, { assumePt: false, width: linkQrSize * 2.83465, height: linkQrSize * 2.83465 });
            doc.fontSize(8).fillColor('black').text("mischwald.kendlbat.dev", (x) * 2.83465, (y + linkQrSize) * 2.83465 + 1, {
                width: linkQrSize * 2.83465,
                align: 'center',
                lineBreak: false,
                continued: false,
            });
        }
    }

    doc.end();
    return doc;
}

async function main() {
    const linkQr = await Bun.file("./link.svg").text();

    const tagIds = Array.from({ length: 1000 }, (_, i) => i); // Tag IDs from 0 to 51
    const doc = generateDocumentWithTags(Object.entries(cards).flatMap(([key, card]) => {
        if (card.type === CardType.Tree) {
            return [{ id: parseInt(key), rotation: 0, label: key }];
        } else {
            if (card.direction === SplitCardDirection.Horizontal) {
                return [
                    {
                        id: parseInt(key),
                        rotation: 180,
                        label: key + "T"
                    },
                    {
                        id: parseInt(key.padStart(4, "1000")),
                        rotation: 0,
                        label: key + "B"
                    }
                ];
            } else {
                return [
                    {
                        id: parseInt(key),
                        rotation: 90,
                        label: key + "L"
                    },
                    {
                        id: parseInt(key.padStart(4, "1000")),
                        rotation: 270,
                        label: key + "R"
                    }
                ];
            }
        }
    }), linkQr);
    // Save to file using bun fs
    const file = Bun.file("out.pdf");
    await new Promise<void>((resolve, reject) => {
        doc.pipe(blobStream()).on('finish', function () {
            // @ts-ignore
            const blob = this.toBlob('application/pdf');
            file.write(blob);
            console.log("PDF saved as out.pdf");
            resolve();
        }).on('error', function (err: any) {
            reject(err);
        });
    });


}

main();


