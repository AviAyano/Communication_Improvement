// "Crayon table" look: white paper on a soft teal table, chunky toy-like buttons in
// quiet colours, dark ink outlines. No neon, no harsh red, for children with sensory
// sensitivities. Text and icons on coloured buttons are always ink, for contrast.
export const theme = {
  canvas: '#FFF9F0', // the paper
  toolbar: '#CDE7E4', // the table
  toolbarBorder: '#A9D0CC',
  accent: '#2F7F86', // links, switches, outlines of what is selected
  text: '#3A4A5A', // ink
  danger: '#A8433A',
  white: '#FFFFFF',
};

/** Button colours: the face and its darker lower edge. Each colour keeps one meaning across the app. */
export const faces = {
  sun: { face: '#FFD97A', edge: '#E0B048' }, // stories
  sky: { face: '#A9DCF5', edge: '#74B6D6' }, // worlds
  coral: { face: '#FF9E90', edge: '#DB7467' }, // talking
  lilac: { face: '#D5C6F2', edge: '#AC99D4' }, // writing
  leaf: { face: '#9ADBA9', edge: '#69B47C' }, // yes, save, go on
  paper: { face: '#FFFFFF', edge: '#A9D0CC' }, // quiet tools
  rose: { face: '#F9C9C3', edge: '#DB9A92' }, // delete
};
export type Face = keyof typeof faces;

// Big, distinct crayon colours (no neon, no harsh red).
export const crayons = [
  '#3A4A5A', // charcoal
  '#E57373', // soft red
  '#FFB74D', // orange
  '#FFE082', // yellow
  '#81C784', // green
  '#64B5F6', // blue
  '#BA68C8', // purple
  '#A1887F', // brown
  '#F8BBD0', // pink
];
export const crayonNames = ['שחור', 'אדום', 'כתום', 'צהוב', 'ירוק', 'כחול', 'סגול', 'חום', 'ורוד'];

export const brushSizes = [6, 14, 28];
