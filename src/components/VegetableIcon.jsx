import { canonicalVegetableKey } from '../utils/localizedNames'

// Hand-drawn vegetable icon set for DigiMandi (Sabji ka Sensex).
// One consistent style: 24x24 viewBox, 1.4 stroke, round caps/joins,
// muted natural fills. No emoji, no external images, no icon library.
// Icons are decorative (aria-hidden); the vegetable name text always remains.

const G = '#2E6B3E' // deep leaf green (strokes)
const GL = '#A8C69F' // light leaf fill
const GM = '#5C9A68' // mid leaf fill
const GP = '#DCE9D2' // pale green fill

const ART = {
  tomato: (
    <>
      <circle cx="12" cy="14" r="6.8" fill="#D96A5A" stroke="#A63E33" />
      <path d="M12 7.2c-1.8-1.6-4.4-1.8-6-.6 1.6.4 2.4 1.2 2.8 2.2M12 7.2c1.8-1.6 4.4-1.8 6-.6-1.6.4-2.4 1.2-2.8 2.2M12 7.2V4.6c0-.8.6-1.4 1.4-1.6" fill={GM} stroke={G} />
      <path d="M8.6 11.4c-.6 1.8-.4 3.8.6 5.4" fill="none" stroke="#F0B4A8" />
    </>
  ),
  potato: (
    <>
      <path d="M6.5 8.2c2.8-2.4 8.6-2.6 11.4-.4 2.4 1.9 2.2 6-.2 8.4-2.8 2.8-8.8 3-11.6.6C3.6 14.6 3.9 10.4 6.5 8.2Z" fill="#DDBE93" stroke="#8A6A4A" />
      <circle cx="9" cy="11" r="0.9" fill="#B9976B" stroke="none" />
      <circle cx="14.6" cy="13.8" r="0.9" fill="#B9976B" stroke="none" />
      <circle cx="11" cy="16" r="0.8" fill="#B9976B" stroke="none" />
    </>
  ),
  onion: (
    <>
      <path d="M12 6.4c3.8 1.8 6 4.8 6 8.2 0 3.6-2.7 6-6 6s-6-2.4-6-6c0-3.4 2.2-6.4 6-8.2Z" fill="#EFE3F2" stroke="#8A6FA8" />
      <path d="M12 6.4c-1.6 3-2.4 6-2.4 9 0 2 .4 3.8 1.2 5.2M12 6.4c1.6 3 2.4 6 2.4 9 0 2-.4 3.8-1.2 5.2" fill="none" stroke="#C4A9D6" />
      <path d="M12 6.4c-.2-1.6.2-3 1.2-4.2M12 6.4c-1-1.2-2.4-1.8-3.8-1.6" fill="none" stroke={G} />
    </>
  ),
  okra: (
    <>
      <path d="M8.2 5.4c4.6 2.2 8 7 9.6 13.4.2 1-.8 1.8-1.7 1.3C11 16.6 7.8 11.8 6.8 7.2c-.2-1.2.6-2.2 1.4-1.8Z" fill={GL} stroke={G} />
      <path d="M9.4 7.6c3.2 2.6 5.6 6.2 7 10.4M7.6 8.8c2.4 3.4 4.6 6.8 6.6 10" fill="none" stroke={GM} />
      <path d="M8.2 5.4 6.4 3.6M8.2 5.4c-1.2.2-2.2-.2-3-1.2" fill="none" stroke={G} />
    </>
  ),
  brinjal: (
    <>
      <path d="M13.4 8.6c3.6.8 5.8 3.8 5.4 7-.4 3.4-3.4 5.6-7 5.2-3.8-.4-6.2-3.6-5.8-7.4.3-2.8 2.2-4.8 4.8-5.4" fill="#7A5CA6" stroke="#4E3670" />
      <path d="M10.8 8c-.6-2 .2-3.8 2-4.8.4 1.2 1.2 2 2.4 2.4-.6 1.6-2 2.6-3.8 2.8" fill={GM} stroke={G} />
      <path d="M9.6 12.2c-.4 2 .2 4 1.6 5.4" fill="none" stroke="#B9A6D4" />
    </>
  ),
  cauliflower: (
    <>
      <circle cx="8.6" cy="10.6" r="3.2" fill="#F6F1E2" stroke="#B8A67E" />
      <circle cx="15.4" cy="10.6" r="3.2" fill="#F6F1E2" stroke="#B8A67E" />
      <circle cx="12" cy="8.2" r="3.4" fill="#FBF7EA" stroke="#B8A67E" />
      <circle cx="12" cy="12.6" r="3" fill="#F6F1E2" stroke="#B8A67E" />
      <path d="M5.4 14.6c1.8 3 4.2 4.8 6.6 4.8s4.8-1.8 6.6-4.8c-1.6.6-3 .4-4.2-.6-1.4 1-3.4 1-4.8 0-1.2 1-2.6 1.2-4.2.6Z" fill={GL} stroke={G} />
    </>
  ),
  chilli: (
    <>
      <path d="M9.2 6.8c5.4.6 9.2 4.4 10 10.2.2 1.4-1.4 2.2-2.4 1.2-3.8-3.8-6.8-7.6-8.6-11-.4-.8.2-1.6 1-1.4Z" fill="#4C9A57" stroke={G} />
      <path d="M11 9c2.8 1.4 5 3.8 6.2 7" fill="none" stroke="#A8C69F" />
      <path d="M9.2 6.8C8.2 5.4 8 3.8 8.8 2.6c1.2 1 2.8 1.2 4.2.6-.8 1.6-2.2 2.6-3.8 3.6Z" fill={GM} stroke={G} />
    </>
  ),
  spinach: (
    <>
      <path d="M12 20.4c-4-2-6.4-5.8-6.2-10.6 3.8.2 6.4 2.4 6.2 10.6Z" fill={GL} stroke={G} />
      <path d="M12 20.4c4-2 6.4-5.8 6.2-10.6-3.8.2-6.4 2.4-6.2 10.6Z" fill={GM} stroke={G} />
      <path d="M12 20.4V6.2c2.2 1.8 3.2 4.2 2.8 7-.4 3-1.4 5.4-2.8 7.2-1.4-1.8-2.4-4.2-2.8-7.2-.4-2.8.6-5.2 2.8-7Z" fill="#7FB069" stroke={G} />
    </>
  ),
  carrot: (
    <>
      <path d="M9.4 9.6c2.6-1.4 5.6-1 7.4 1L11 20.2c-.6 1-2 .8-2.2-.4L7.4 11c-.2-1 .6-1.8 2-1.4Z" fill="#E8935C" stroke="#B85C2E" />
      <path d="M10.4 13.4h2.8M9.8 16.2h2.2" stroke="#B85C2E" fill="none" />
      <path d="M10.6 9.2C9.8 6.8 8.2 5 6 4.2M12.4 8.8c0-2.6.8-4.8 2.4-6.4M14.2 9.4c1-2.2 2.6-3.8 4.8-4.6" fill="none" stroke={G} />
    </>
  ),
  'bottle-gourd': (
    <>
      <path d="M12 4.2c1.8 0 3 1.4 3 3.2 0 1.2-.4 2.2-.4 3.4 2.4 1.2 4 3.6 4 6.4 0 3-2.8 4.8-6.6 4.8s-6.6-1.8-6.6-4.8c0-2.8 1.6-5.2 4-6.4 0-1.2-.4-2.2-.4-3.4 0-1.8 1.2-3.2 3-3.2Z" fill={GP} stroke={G} />
      <path d="M9.4 13.4c-.6 1.8-.2 3.8 1 5.2" fill="none" stroke={GL} />
      <path d="M12 4.2c.2-1 .8-1.8 1.8-2.2" fill="none" stroke={G} />
    </>
  ),
  cabbage: (
    <>
      <circle cx="12" cy="12.6" r="7.4" fill={GP} stroke={G} />
      <path d="M12 5.2c-2.6 2.2-4 4.8-4 7.4s1.4 5.2 4 7.4c2.6-2.2 4-4.8 4-7.4s-1.4-5.2-4-7.4Z" fill="none" stroke={GL} />
      <path d="M5.2 9.6c2.2 1 4.4 1.4 6.8 1.4s4.6-.4 6.8-1.4M5.6 15.8c2-1 4.2-1.4 6.4-1.4s4.4.4 6.4 1.4" fill="none" stroke={GL} />
      <path d="M12 5.2c-.4-1.4.2-2.8 1.4-3.6" fill="none" stroke={G} />
    </>
  ),
  peas: (
    <>
      <path d="M5.4 5.8c5.6.4 10.4 4.2 12.4 10 .4 1.2-.8 2.2-2 1.8C10.6 15.8 6.6 11.8 4.8 7.4c-.4-1 .2-1.8.6-1.6Z" fill={GL} stroke={G} />
      <circle cx="9" cy="9.4" r="1.9" fill="#7FB069" stroke={G} />
      <circle cx="12.2" cy="12" r="1.9" fill="#7FB069" stroke={G} />
      <circle cx="15" cy="14.8" r="1.7" fill="#7FB069" stroke={G} />
      <path d="M5.4 5.8C4.6 4.4 4.6 3 5.4 1.8" fill="none" stroke={G} />
    </>
  ),
  beans: (
    <>
      <path d="M8 3.6c.8 5.4.4 11-1.2 16.4-.2 1-1.8 1.2-2.2.2C3.4 14.8 3.8 8.8 5.8 4c.4-1 2-1.2 2.2-.4Z" fill={GM} stroke={G} />
      <path d="M16.4 3.6c1.8 5 2 10.6.6 16-.2 1-1.8 1.2-2.2.2-1.8-5-2-10.8-.6-16 .2-1 1.8-1.2 2.2-.2Z" fill={GL} stroke={G} />
      <path d="M11.4 4.4c1.4 4.8 1.6 10 .6 15.2" fill="none" stroke={G} />
    </>
  ),
  capsicum: (
    <>
      <path d="M8.6 8.2C6.4 9.4 5.4 12 5.8 15c.4 3.4 2.8 5.4 6.2 5.4s5.8-2 6.2-5.4c.4-3-.6-5.6-2.8-6.8-1.8.8-5 .8-6.8 0Z" fill="#5C9A68" stroke={G} />
      <path d="M9.4 8.8c-1 3.4-1 7.2 0 10.8M14.6 8.8c1 3.4 1 7.2 0 10.8" fill="none" stroke={GL} />
      <path d="M9.8 8.2c.4-1.8 1.4-3 3-3.6.8 1.2 2 1.8 3.4 1.8-.6 1.4-1.8 2.2-3.4 2.4" fill={GM} stroke={G} />
    </>
  ),
  cucumber: (
    <>
      <path d="M6.8 5.2c4.8 1.8 8.8 5.8 10.6 10.6.6 1.6-.8 3-2.4 2.4C10.2 16.4 6.2 12.4 4.4 7.6 3.8 6 5.2 4.6 6.8 5.2Z" fill={GL} stroke={G} />
      <path d="M7.6 7.4c3.2 1.8 5.8 4.4 7.6 7.6M5.8 9.6c2.4 2.6 5 5.2 7.6 7.6" fill="none" stroke={GM} />
      <path d="M6.8 5.2 5.2 3.4" stroke={G} fill="none" />
    </>
  ),
  pumpkin: (
    <>
      <path d="M12 7.4c4.8-1.6 8.4 1.8 8.4 6 0 4.4-3.8 7.2-8.4 7.2S3.6 17.8 3.6 13.4c0-4.2 3.6-7.6 8.4-6Z" fill="#E8935C" stroke="#B85C2E" />
      <path d="M12 7.4c-1.8 1.8-2.8 4-2.8 6.6s1 4.8 2.8 6.6c1.8-1.8 2.8-4 2.8-6.6S13.8 9.2 12 7.4ZM7.4 8.4c-1.2 2.8-1.2 7.2 0 10M16.6 8.4c1.2 2.8 1.2 7.2 0 10" fill="none" stroke="#C97A45" />
      <path d="M12 7.4c-.2-1.8.6-3.4 2-4.4" fill="none" stroke={G} />
    </>
  ),
  radish: (
    <>
      <path d="M9.4 9.8c2-1.2 4.6-1 6.2.6 1.4 1.4 1.2 3.6-.2 5.4l-3.8 5c-.6.8-1.8.6-2-.4l-.8-8.8c0-.8.2-1.4.6-1.8Z" fill="#FBF7EA" stroke="#C97B8A" />
      <path d="M9.4 10.4c1.8 1.2 4 1.4 6 .6" fill="none" stroke="#E3A7B4" />
      <path d="M11 9.4C10 6.8 8.2 4.8 5.8 4M12.6 9c.2-2.8 1.4-5.2 3.6-6.8M13.8 9.8c1.6-2 3.8-3.2 6.2-3.4" fill="none" stroke={G} />
    </>
  ),
  beetroot: (
    <>
      <path d="M12 9.6c3.6 0 6 2.6 6 5.8 0 2.6-1.8 4.4-4.2 5.2l-1 1.8c-.4.6-1.2.6-1.6 0l-1-1.8C7.8 19.8 6 18 6 15.4c0-3.2 2.4-5.8 6-5.8Z" fill="#A64A63" stroke="#6E2A40" />
      <path d="M9.4 13c-.4 1.8.2 3.6 1.4 4.8" fill="none" stroke="#D18CA3" />
      <path d="M11 9.6C10.2 6.8 8.6 4.6 6.2 3.4M12.6 9.4c.4-2.8 1.8-5 4-6.4M13.8 10c1.8-1.6 4-2.4 6.2-2.2" fill="none" stroke={G} />
    </>
  ),
  garlic: (
    <>
      <path d="M12 5.4c3.4 1.6 5.6 4.6 5.6 8 0 3.8-2.6 6.2-5.6 6.2s-5.6-2.4-5.6-6.2c0-3.4 2.2-6.4 5.6-8Z" fill="#F6F1E2" stroke="#B8A67E" />
      <path d="M12 5.4c-1.4 3-2 6.2-1.8 9.4.2 1.8.8 3.4 1.8 4.8 1-1.4 1.6-3 1.8-4.8.2-3.2-.4-6.4-1.8-9.4Z" fill="none" stroke="#D8C3A5" />
      <path d="M12 5.4V3.2c0-.8.6-1.4 1.4-1.6" fill="none" stroke="#B8A67E" />
    </>
  ),
  ginger: (
    <>
      <path d="M8.6 6.2c1.8-1.4 4.4-1 5.6.8 2.2-.6 4.4.8 4.8 3 .3 1.8-.8 3.4-2.4 4 .6 1.8-.4 3.8-2.2 4.4-1.6.6-3.4-.2-4.2-1.6-2 .4-4-.8-4.4-2.8-.3-1.6.6-3.2 2-3.8C6.6 8.6 7.2 7 8.6 6.2Z" fill="#E8D3AC" stroke="#A9854F" />
      <path d="M9.4 10.2c1.4.6 3 .6 4.4 0M10.2 14.6c1.2.4 2.6.2 3.6-.6" fill="none" stroke="#C4A26B" />
    </>
  ),
  lemon: (
    <>
      <path d="M5.6 14.8c2.8-4.6 7-7.4 11-7.6 1.4 0 2.2 1.4 1.6 2.6-2 4.4-6 7.4-10.4 8.2-1.6.3-3-1.6-2.2-3.2Z" fill="#F2DC9B" stroke="#C79A2E" />
      <path d="M16.6 7.2c.6-2 2.2-3.4 4.2-3.8.2 2-.8 3.8-2.6 4.8" fill={GL} stroke={G} />
      <path d="M8.4 14.6c2-2.6 4.6-4.6 7.6-5.8" fill="none" stroke="#E4C56A" />
    </>
  ),
  coriander: (
    <>
      <path d="M12 21v-8M12 15c-2.4-.4-4.2-2-5-4.4M12 13c2.4-.4 4.2-2 5-4.4" fill="none" stroke={G} />
      <path d="M7 10.6C5.2 10.4 3.8 9.2 3.4 7.4c1.8-.4 3.6.4 4.6 2M17 8.6c1.8-.2 3.2-1.4 3.6-3.2-1.8-.4-3.6.4-4.6 2M12 13V7.6M9.4 8.2C8.4 6.6 8.4 4.6 9.4 3c1.4 1.2 2 3 1.6 4.8M14.6 8.2c1-1.6 1-3.6 0-5.2-1.4 1.2-2 3-1.6 4.8" fill={GL} stroke={G} />
    </>
  ),
  methi: (
    <>
      <path d="M12 21V9" fill="none" stroke={G} />
      <ellipse cx="8.4" cy="7.6" rx="2.6" ry="1.7" transform="rotate(-32 8.4 7.6)" fill={GL} stroke={G} />
      <ellipse cx="15.6" cy="7.6" rx="2.6" ry="1.7" transform="rotate(32 15.6 7.6)" fill={GL} stroke={G} />
      <ellipse cx="12" cy="5.2" rx="1.9" ry="2.7" fill={GM} stroke={G} />
      <ellipse cx="8.8" cy="13.4" rx="2.3" ry="1.5" transform="rotate(-28 8.8 13.4)" fill={GP} stroke={G} />
      <ellipse cx="15.2" cy="13.4" rx="2.3" ry="1.5" transform="rotate(28 15.2 13.4)" fill={GP} stroke={G} />
    </>
  ),
  'bitter-gourd': (
    <>
      <path d="M9 4.6c3.8 2.4 6.4 6.8 7.2 12 .2 1.4-1.2 2.4-2.4 1.8C9.4 16.2 6.6 11.8 6 7.2c-.2-1.6 1.4-3.4 3-2.6Z" fill="#7FB069" stroke={G} />
      <path d="M9.8 8.4l1.6 1.2M8.8 11.6l1.8 1M10.6 14.6l1.6.8M12.6 10l1.4 1.4" fill="none" stroke={G} />
      <path d="M9 4.6C8.2 3.4 8 2 8.8 1" fill="none" stroke={G} />
    </>
  ),
  'ridge-gourd': (
    <>
      <path d="M9.4 3.8c3.4 3.2 5.6 8 6.2 13.6.2 1.6-1.6 2.6-2.8 1.6C8.6 15.6 6.4 10.6 6.4 6c0-1.8 1.8-3.2 3-2.2Z" fill={GP} stroke={G} />
      <path d="M9.6 6c2.2 3 3.6 6.8 4.2 11M7.6 7.4c1.6 3.4 3 6.8 4 10.2" fill="none" stroke={GM} />
      <path d="M9.4 3.8 8.2 2" stroke={G} fill="none" />
    </>
  ),
  'snake-gourd': (
    <>
      <path d="M8.4 3.4c4.6 1.6 7 5.2 6.2 9-.6 3-3 4.6-3 7.2 0 1.2-1.8 1.6-2.4.4-1.4-3-.6-6 1.2-8.4 1.6-2.2.6-4.6-1.8-5.8C7 5 7.2 3 8.4 3.4Z" fill={GP} stroke={G} />
      <path d="M10 6.4c2 1.2 2.8 3.2 2 5.2" fill="none" stroke={GL} />
      <path d="M8.4 3.4 7 2" stroke={G} fill="none" />
    </>
  ),
  drumstick: (
    <>
      <path d="M7.2 3.2c4.2 4 7.6 9.4 9.8 15.6.4 1.2-1.2 2.2-2.2 1.4C10.2 16.2 7.2 10.8 5.6 5c-.4-1.4.8-2.6 1.6-1.8Z" fill={GL} stroke={G} />
      <path d="M8.2 7.4l2.2 1M9.8 11l2.2 1M11.4 14.6l2.2 1" fill="none" stroke={GM} />
    </>
  ),
  'raw-banana': (
    <>
      <path d="M7.4 5.4c5.2.8 9.2 4.6 10.4 10 .4 1.6-1.4 2.8-2.8 1.8C10.6 14 7.6 10.2 6.2 6.8c-.4-1 .4-1.6 1.2-1.4Z" fill="#B9D29A" stroke={G} />
      <path d="M9 8c3 1.6 5.4 4.2 6.8 7.4" fill="none" stroke={GM} />
      <path d="M7.4 5.4 6 3.4" stroke={G} fill="none" />
    </>
  ),
  'sweet-potato': (
    <>
      <path d="M5.8 9.4c3.6-2.8 9-3 12.4-.6 2.2 1.6 2.2 4.6 0 6.6-3.4 3-9 3.2-12.4.6-2-1.6-2-4.8 0-6.6Z" fill="#C98A7A" stroke="#8A4A3A" />
      <path d="M8.6 10.6c2.6-1.2 5.6-1.2 8.2 0" fill="none" stroke="#A65F4C" />
      <path d="M18.2 8.8c1-1.2 2.4-1.8 4-1.8" fill="none" stroke={G} />
    </>
  ),
  arbi: (
    <>
      <path d="M9.2 10.4c2.8-1.6 6.4-1 8.4 1.4 1.8 2.2 1.4 5.4-.8 7.2-2.6 2.2-6.8 2-9.2-.4-2-2-2.2-5.4.2-7.4" fill="#C4A26B" stroke="#8A6A4A" />
      <path d="M8.2 13.4c2.4 1.2 5.4 1.4 8 .4M9 16.8c1.8.8 4 .8 5.8 0" fill="none" stroke="#A9854F" />
      <path d="M12.4 9.6C12 6.6 13.4 3.8 16 2.4c.6 3-.6 5.8-3.6 7.2Z" fill={GL} stroke={G} />
    </>
  ),
  yam: (
    <>
      <path d="M6.4 8.6c3.4-2.4 8.4-2.4 11.4.2 2.4 2 2.4 5.8 0 8.2-3 3-8.2 3-11.4.2-2.4-2.2-2.4-6.2 0-8.6Z" fill="#A9854F" stroke="#6E5233" />
      <ellipse cx="12" cy="12.8" rx="4.6" ry="3.6" fill="#F3EAD3" stroke="#B8A67E" />
      <circle cx="10.6" cy="12" r="0.7" fill="#D8C3A5" stroke="none" />
      <circle cx="13.6" cy="13.8" r="0.7" fill="#D8C3A5" stroke="none" />
    </>
  ),
  mushroom: (
    <>
      <path d="M4.6 11.4C5.4 6.8 8.4 4.2 12 4.2s6.6 2.6 7.4 7.2c.2 1-.6 1.8-1.6 1.8H6.2c-1 0-1.8-.8-1.6-1.8Z" fill="#C98A7A" stroke="#8A4A3A" />
      <path d="M9.4 13.2h5.2l.8 5.4c.2 1.2-.8 2.2-2 2.2h-2.8c-1.2 0-2.2-1-2-2.2l.8-5.4Z" fill="#F6F1E2" stroke="#B8A67E" />
      <circle cx="9.2" cy="8.6" r="1.1" fill="#E8B4A0" stroke="none" />
      <circle cx="14.8" cy="7.6" r="0.9" fill="#E8B4A0" stroke="none" />
    </>
  ),
  corn: (
    <>
      <path d="M9.6 4.6c2.8-1.2 5.6.6 6.4 3.6.8 3.4-.6 7.4-3.4 10-1.4 1.2-3.4.6-4-1.2-.8-3.6-.6-7.6 1-12.4Z" fill="#F2DC9B" stroke="#C79A2E" />
      <path d="M10.6 7.6h3.4M10.2 10.6h4M10.4 13.6h3.4M12.4 5.4c-.4 4-.2 8 .6 12" fill="none" stroke="#E4C56A" />
      <path d="M9.8 15.4c-2.2.6-3.8 2.2-4.4 4.6 2.2.2 4.2-1 5.4-3M13.4 17c1.8 1 2.8 2.8 3 5-2-.4-3.6-2-4.2-4" fill={GL} stroke={G} />
    </>
  ),
  broccoli: (
    <>
      <circle cx="8.2" cy="9.4" r="3.4" fill={GM} stroke={G} />
      <circle cx="15.8" cy="9.4" r="3.4" fill={GM} stroke={G} />
      <circle cx="12" cy="6.8" r="3.6" fill="#4C8A57" stroke={G} />
      <path d="M10.2 12.4h3.6l.8 6.2c.2 1.2-.8 2.2-2 2.2h-1.2c-1.2 0-2.2-1-2-2.2l.8-6.2Z" fill={GL} stroke={G} />
    </>
  ),
  lettuce: (
    <>
      <path d="M12 20.6c-4.6 0-7.8-3-8-7.2-.2-3.4 2-6.2 5-7.2.8-1.6 2.6-2.4 4.4-1.8 3.4.2 5.8 3 5.6 6.6-.2 5-3.2 9.6-7 9.6Z" fill={GP} stroke={G} />
      <path d="M12 20.6c-1.8-3-2.2-6.6-1-10.4M12 20.6c1.8-3 2.2-6.6 1-10.4M7.4 13.4c1.6.8 3.4 1 5.2.6M16.6 13.4c-1.6.8-3.4 1-5.2.6" fill="none" stroke={GL} />
    </>
  ),
  'spring-onion': (
    <>
      <path d="M10.4 13.4c2.4.2 4 2 4 4.2 0 2-1.6 3.4-3.6 3.4s-3.6-1.6-3.4-3.8c.2-2 1.4-3.6 3-3.8Z" fill="#FBF7EA" stroke="#8A6FA8" />
      <path d="M10.8 13.6C9.8 9.8 8 6.4 5.4 4M12 13.4c0-4 .8-7.8 2.4-11M13 13.8c1.4-3.4 3.6-6.2 6.4-8" fill="none" stroke={GM} />
    </>
  ),
  mint: (
    <>
      <path d="M12 21V8" fill="none" stroke={G} />
      <path d="M12 12.4c-3 .4-5.6-1.2-6.8-4 2.8-1 5.8.2 6.8 4ZM12 12.4c3 .4 5.6-1.2 6.8-4-2.8-1-5.8.2-6.8 4ZM12 8.6C10.6 6.4 10.6 3.6 12 1.6c1.4 2 1.4 4.8 0 7Z" fill={GL} stroke={G} />
      <path d="M12 17.4c-2.4.2-4.4-1.2-5.4-3.4 2.2-.8 4.6.4 5.4 3.4ZM12 17.4c2.4.2 4.4-1.2 5.4-3.4-2.2-.8-4.6.4-5.4 3.4Z" fill={GP} stroke={G} />
    </>
  ),
  'curry-leaves': (
    <>
      <path d="M6 20.6C9 15.4 13 9.4 18.4 4" fill="none" stroke={G} />
      <ellipse cx="8.8" cy="15.6" rx="2.7" ry="1.5" transform="rotate(-38 8.8 15.6)" fill={GM} stroke={G} />
      <ellipse cx="12.6" cy="17.4" rx="2.7" ry="1.5" transform="rotate(18 12.6 17.4)" fill={GL} stroke={G} />
      <ellipse cx="11.6" cy="11.4" rx="2.7" ry="1.5" transform="rotate(-38 11.6 11.4)" fill={GM} stroke={G} />
      <ellipse cx="15.4" cy="13.2" rx="2.7" ry="1.5" transform="rotate(18 15.4 13.2)" fill={GL} stroke={G} />
      <ellipse cx="14.6" cy="7.4" rx="2.5" ry="1.4" transform="rotate(-38 14.6 7.4)" fill={GM} stroke={G} />
    </>
  ),
  'raw-mango': (
    <>
      <path d="M9.4 6.4c3.8-1 7.6 1.4 8.8 5.4 1 3.6-1 7.4-4.6 8.8-3.2 1.2-6.8-.4-8.2-3.6C3.8 13.4 5.8 7.4 9.4 6.4Z" fill="#B9D29A" stroke={G} />
      <path d="M8.6 10c-.6 2.4 0 5 1.6 7" fill="none" stroke={GL} />
      <path d="M10.4 6.2c.6-1.8 2-3 3.8-3.4.4 1.8-.6 3.6-2.4 4.4" fill={GM} stroke={G} />
    </>
  ),
  jackfruit: (
    <>
      <path d="M12 5.4c3.8 0 6.4 3.4 6.4 7.8 0 4.6-2.8 7.8-6.4 7.8s-6.4-3.2-6.4-7.8c0-4.4 2.6-7.8 6.4-7.8Z" fill="#C9CE8A" stroke="#7A7A3A" />
      <path d="M8.6 9.4l1.4 1.4M13.4 8.6l1.4 1.4M8.2 13.4l1.4 1.4M13.8 13l1.4 1.4M11 16.6l1.4 1.2" fill="none" stroke="#9A9A52" />
      <path d="M12 5.4V3.2c0-.8.6-1.4 1.4-1.6" fill="none" stroke="#7A7A3A" />
    </>
  ),
  'raw-papaya': (
    <>
      <path d="M12 5c3.2 0 5.6 3.2 5.6 7.6 0 4.8-2.4 8.4-5.6 8.4s-5.6-3.6-5.6-8.4C6.4 8.2 8.8 5 12 5Z" fill="#8FBF7A" stroke={G} />
      <path d="M9.6 7.4c-1 3.4-1 7.4 0 11M14.4 7.4c1 3.4 1 7.4 0 11" fill="none" stroke={GL} />
      <path d="M12 5c.2-1.2.8-2.2 1.8-2.8" fill="none" stroke={G} />
    </>
  ),
  parwal: (
    <>
      <path d="M7.6 6.8c3.2-1.8 7.2-.8 9.2 2.2 1.8 2.8 1 6.6-1.8 8.8-2.8 2.2-6.8 1.8-9.2-.8C3.6 14.4 4.6 8.6 7.6 6.8Z" fill={GL} stroke={G} />
      <path d="M8.6 8.2c2.4 2.4 4 5.4 4.6 8.8M12.4 7.4c1.8 2.6 2.8 5.8 2.8 9" fill="none" stroke={GM} />
      <path d="M7.6 6.8 6 5" stroke={G} fill="none" />
    </>
  ),
  kundru: (
    <>
      <path d="M6.8 10.2c2.8-2.6 7-2.8 9.8-.4 2.4 2 2.4 5.6 0 7.8-2.8 2.6-7.2 2.4-9.8-.4-2-2.2-2-5.2 0-7Z" fill="#7FB069" stroke={G} />
      <path d="M9.4 8.8c-1 2.6-1 5.6 0 8.2M13.4 8.4c1.2 2.6 1.2 5.8 0 8.6" fill="none" stroke="#EAF2E2" />
      <path d="M16.6 9.8c1-.8 2.4-1 3.6-.6" fill="none" stroke={G} />
    </>
  ),
  'cluster-beans': (
    <>
      <path d="M12 3.4v3" stroke={G} fill="none" />
      <path d="M9.4 6.4c.4 4.6 0 9.4-1.2 14-.2 1-1.8 1.2-2.2.2C4.8 16.2 5 11.2 6.8 7c.4-1 2.4-1.6 2.6-.6Z" fill={GM} stroke={G} />
      <path d="M14.6 6.4c1.8 4.2 2 9.2.8 13.6-.2 1-1.8.8-2.2-.2-1.2-4.6-1.6-9.4-1.2-14 .2-1 2.2-.4 2.6.6Z" fill={GL} stroke={G} />
      <path d="M12 6.4c.6 4.4.6 9 0 13.6" fill="none" stroke={G} />
    </>
  ),
  'long-beans': (
    <>
      <path d="M8.6 3c3.8 2.6 5.6 6.8 4.6 11-.8 3.2-3.4 5.2-6.4 5.6-1 .2-1.8-1-1-1.8 2-2 4.4-3.6 5-6 .6-2.6-.8-5.2-3-6.6C6.6 4.4 7.4 2.4 8.6 3Z" fill={GL} stroke={G} />
      <path d="M15.4 3.6c2.8 3.6 3.6 8.4 2 12.8-.4 1-2 .8-2.2-.4-.6-4-.4-8.2.6-12 .2-1 1.2-1.2 1.6-.4Z" fill={GM} stroke={G} />
    </>
  ),
  turnip: (
    <>
      <path d="M12 10.2c3.6 0 6.2 2.4 6.2 5.4 0 2.4-1.6 4.2-3.8 5l-1.2 1.8c-.4.6-1.4.6-1.8 0l-1.2-1.8c-2.2-.8-3.8-2.6-3.8-5 0-3 2.6-5.4 5.6-5.4Z" fill="#FBF7EA" stroke="#8A6FA8" />
      <path d="M6.4 13.6c3.4 1.4 7.4 1.4 10.8 0" fill="none" stroke="#C4A9D6" />
      <path d="M11 10.2C10.2 7.4 8.6 5.2 6.2 4M12.6 10c.4-2.8 1.8-5 4-6.4" fill="none" stroke={G} />
    </>
  ),
  'mustard-greens': (
    <>
      <path d="M12 21v-7" fill="none" stroke="#7A7A3A" />
      <path d="M12 14C8.6 13.6 6 11.2 5.2 7.6c3.4-.6 6.4 1.4 6.8 6.4ZM12 14c3.4-.4 6-2.8 6.8-6.4-3.4-.6-6.4 1.4-6.8 6.4ZM12 11.4C10.4 8.8 10.4 5.4 12 2.8c1.6 2.6 1.6 6 0 8.6Z" fill="#A9BD6B" stroke={G} />
    </>
  ),
  bathua: (
    <>
      <path d="M12 21V9" fill="none" stroke={G} />
      <path d="M12 12.6 7.6 9.8l1-4.2 3.4 2.6ZM12 12.6l4.4-2.8-1-4.2-3.4 2.6ZM12 9.6 9.8 5.4 12 2.2l2.2 3.2Z" fill="#8FAE94" stroke={G} />
      <path d="M12 16.8l-3.6-2.2.8-3.4 2.8 2.2ZM12 16.8l3.6-2.2-.8-3.4-2.8 2.2Z" fill={GL} stroke={G} />
    </>
  ),
  chaulai: (
    <>
      <path d="M12 21V10" fill="none" stroke="#A64A63" />
      <path d="M12 13.4C8.8 13.2 6.2 11.2 5.2 8c3.2-.8 6.2 1 6.8 5.4ZM12 13.4c3.2-.2 5.8-2.2 6.8-5.4-3.2-.8-6.2 1-6.8 5.4ZM12 10.6C10.6 8 10.8 4.8 12.4 2.6c1.8 2.4 1.6 5.6-.4 8Z" fill="#7FB069" stroke={G} />
      <path d="M8.6 10.4c1.2.8 2.4 1.4 3.4 2.4M15.4 10.4c-1.2.8-2.4 1.4-3.4 2.4" fill="none" stroke="#C97B8A" />
    </>
  ),
  generic: (
    <>
      <path d="M12 20.8C7.4 18.6 4.8 14.6 5 9.4c5-.4 9.2 2 10.8 6.4.8 2.4-.6 4.8-3.8 5Z" fill={GL} stroke={G} />
      <path d="M12 20.8c.4-4.4 2.2-8.4 5.4-11.6M12 20.8c-.2 1-.8 1.8-1.8 2.2" fill="none" stroke={G} />
    </>
  ),
}

export const VEGETABLE_ICON_KEYS = Object.keys(ART)

// Alias table: English, Hindi (roman), Hindi (Devanagari) and common
// market variants. Seed vegetable ids are included so board rows match
// directly. Matching is exact first, then longest-keyword contains, so
// user-added names like "Karela (Bitter Gourd)" still resolve.
const ALIASES = {
  tomato: ['tomato', 'tamatar', 'टमाटर'],
  potato: ['potato', 'aaloo', 'aloo', 'आलू'],
  onion: ['onion', 'pyaaz', 'pyaz', 'प्याज़', 'प्याज'],
  okra: ['okra', 'bhindi', 'lady finger', 'ladies finger', 'भिंडी', 'भिन्डी'],
  brinjal: ['brinjal', 'baingan', 'eggplant', 'aubergine', 'बैंगन'],
  cauliflower: ['cauliflower', 'gobhi', 'phool gobhi', 'फूल गोभी', 'गोभी'],
  chilli: ['green chilli', 'green chili', 'chilli', 'chili', 'mirchi', 'hari mirchi', 'हरी मिर्च', 'मिर्च'],
  spinach: ['spinach', 'palak', 'पालक'],
  carrot: ['carrot', 'gajar', 'गाजर'],
  'bottle-gourd': ['bottle gourd', 'lauki', 'ghiya', 'लौकी', 'घिया'],
  cabbage: ['cabbage', 'patta gobhi', 'band gobhi', 'पत्ता गोभी', 'बंद गोभी'],
  peas: ['peas', 'pea', 'matar', 'hari matar', 'मटर', 'हरी मटर'],
  beans: ['french beans', 'beans', 'bean', 'sem', 'फ्रेंच बीन्स', 'सेम'],
  capsicum: ['capsicum', 'bell pepper', 'shimla mirch', 'शिमला मिर्च'],
  cucumber: ['cucumber', 'kheera', 'khira', 'खीरा'],
  pumpkin: ['pumpkin', 'kaddu', 'कद्दू', 'कद्दू'],
  radish: ['radish', 'mooli', 'muli', 'मूली'],
  beetroot: ['beetroot', 'beet', 'chukandar', 'चुकंदर'],
  garlic: ['garlic', 'lehsun', 'lasun', 'लहसुन'],
  ginger: ['ginger', 'adrak', 'अदरक'],
  lemon: ['lemon', 'nimbu', 'नींबू', 'निम्बू'],
  coriander: ['coriander', 'dhaniya', 'hara dhaniya', 'धनिया', 'हरा धनिया'],
  methi: ['methi', 'fenugreek', 'मेथी'],
  'bitter-gourd': ['bitter gourd', 'karela', 'करेला'],
  'ridge-gourd': ['ridge gourd', 'turai', 'torai', 'तुरई', 'तोरी'],
  'snake-gourd': ['snake gourd', 'chichinda', 'चिचिंडा'],
  drumstick: ['drumstick', 'sahjan', 'moringa', 'सहजन', 'मुनगा'],
  'raw-banana': ['raw banana', 'banana', 'kaccha kela', 'kela', 'कच्चा केला', 'केला'],
  'sweet-potato': ['sweet potato', 'shakarkand', 'शकरकंद'],
  arbi: ['arbi', 'colocasia', 'taro', 'अरबी'],
  yam: ['yam', 'jimikand', 'suran', 'जिमीकंद', 'सूरन'],
  mushroom: ['mushroom', 'khumbi', 'मशरूम', 'खुंबी'],
  corn: ['corn', 'makka', 'makai', 'bhutta', 'मक्का', 'मकई', 'भुट्टा'],
  broccoli: ['broccoli', 'hari gobhi', 'ब्रोकली'],
  lettuce: ['lettuce', 'salad patta', 'सलाद पत्ता'],
  'spring-onion': ['spring onion', 'hara pyaaz', 'हरी प्याज़', 'हरा प्याज'],
  mint: ['mint', 'pudina', 'पुदीना'],
  'curry-leaves': ['curry leaves', 'curry leaf', 'kadi patta', 'meetha neem', 'कड़ी पत्ता', 'मीठा नीम'],
  'raw-mango': ['raw mango', 'mango', 'kaccha aam', 'kairi', 'कच्चा आम', 'कैरी', 'आम'],
  jackfruit: ['jackfruit', 'kathal', 'कटहल'],
  'raw-papaya': ['raw papaya', 'papaya', 'kaccha papita', 'papita', 'कच्चा पपीता', 'पपीता'],
  parwal: ['parwal', 'pointed gourd', 'परवल'],
  kundru: ['kundru', 'ivy gourd', 'tindora', 'कुंदरू', 'टिंडोरा'],
  'cluster-beans': ['cluster beans', 'gawar', 'guar', 'ग्वार', 'गवार'],
  'long-beans': ['long beans', 'yardlong beans', 'lobia phali', 'लोबिया फली', 'बरबटी'],
  turnip: ['turnip', 'shalgam', 'शलगम'],
  'mustard-greens': ['mustard greens', 'sarson', 'sarso', 'सरसों'],
  bathua: ['bathua', 'बथुआ'],
  chaulai: ['chaulai', 'amaranth', 'चौलाई'],
}

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[()[\]{}.,/\\|_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Flat alias list sorted longest-first so specific names win over
// generic keywords (e.g. "cluster beans" before "beans",
// "spring onion" before "onion", "sweet potato" before "potato").
const ALIAS_INDEX = Object.entries(ALIASES)
  .flatMap(([key, aliases]) => aliases.map((alias) => ({ key, alias: normalize(alias) })))
  .sort((a, b) => b.alias.length - a.alias.length)

const EXACT = new Map(ALIAS_INDEX.map(({ key, alias }) => [alias, key]))

// eslint-disable-next-line react-refresh/only-export-components -- pure resolver shared with tests
export function resolveVegetableIconKey(input) {
  const canonical = canonicalVegetableKey(input)
  if (canonical && ART[canonical]) return canonical
  const fields =
    input && typeof input === 'object'
      ? [input.id, input.english, input.hindi, input.hindiDevanagari, input.name]
      : [input]
  const candidates = fields.map(normalize).filter(Boolean)

  for (const candidate of candidates) {
    if (ART[candidate]) return candidate
    if (EXACT.has(candidate)) return EXACT.get(candidate)
  }
  // Keyword match for user-added names, longest alias first.
  // Latin aliases must match whole words ("pea" must not match "peanut").
  for (const candidate of candidates) {
    const padded = ` ${candidate} `
    for (const { key, alias } of ALIAS_INDEX) {
      if (alias.length < 3) continue
      const isLatin = [...alias].every((ch) => ch.charCodeAt(0) < 128)
      const hit = isLatin ? padded.includes(` ${alias} `) : candidate.includes(alias)
      if (hit) return key
    }
  }
  return 'generic'
}

export default function VegetableIcon({ vegetable, name, className = 'w-6 h-6' }) {
  const key = resolveVegetableIconKey(vegetable ?? name)
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {ART[key]}
    </svg>
  )
}
