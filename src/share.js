// The card for sharing: a picture of the island as it is now, and ways to send it.
import { createCard } from './card.js';

const LINK = 'https://maratmingazov.github.io/conway-village/';
const TEXT = 'My island in Life: Village';
const SIZE = 1080; // a square, the usual size for social networks
const FONT = '"Futura Handwritten"';
const $ = q => document.querySelector(q);

// takePicture(size) returns a canvas with the island
export function createShare(takePicture) {
  const image = $('#picture'), send = $('#send'), save = $('#save'), copy = $('#copy');
  let file = null;

  createCard($('#share'), $('#snap'), async () => {
    file = null;
    send.hidden = true;
    const canvas = takePicture(SIZE);
    await sign(canvas, document.body.classList.contains('dark'));
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', .92));
    file = new File([blob], 'life-village.jpg', { type: blob.type });
    URL.revokeObjectURL(image.src);
    image.src = save.href = URL.createObjectURL(blob);
    send.hidden = !navigator.canShare?.({ files: [file] });
  });

  // the system menu with everything installed on the device
  send.onclick = () => navigator.share({ files: [file], text: `${TEXT} ${LINK}` }).catch(() => {}); // closed without sending

  save.download = 'life-village.jpg';
  $('#post').href = `https://x.com/intent/post?${new URLSearchParams({ text: TEXT, url: LINK })}`;

  copy.onclick = async () => {
    const was = 'Copy link';
    try {
      await navigator.clipboard.writeText(LINK);
      copy.textContent = 'Copied!';
    } catch {
      copy.textContent = 'Not copied';
    }
    setTimeout(() => { copy.textContent = was; }, 1600);
  };
}

// the name and the address at the bottom of the picture
async function sign(canvas, dark) {
  await document.fonts.load(`80px ${FONT}`).catch(() => {}); // without the font the usual one is used
  const c = canvas.getContext('2d');
  c.textAlign = 'center';
  c.fillStyle = dark ? '#f2f4ff' : '#46343c';
  c.shadowColor = dark ? 'rgba(20, 26, 56, .9)' : 'rgba(255, 246, 230, .9)'; // readable over the island too
  c.shadowBlur = 18;
  c.font = `76px ${FONT}, sans-serif`;
  c.fillText('Life: Village', SIZE / 2, SIZE - 84);
  c.font = `28px ${FONT}, sans-serif`;
  c.fillText(LINK.replace(/^https:\/\/|\/$/g, ''), SIZE / 2, SIZE - 36);
}
