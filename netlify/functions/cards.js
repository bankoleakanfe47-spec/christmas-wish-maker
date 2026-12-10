import { POST } from '../../api/cards.js';
export default (req) => POST(req);
export const config = { path: '/api/cards', method: 'POST' };
