import { GET } from '../../api/card.js';
export default (req) => GET(req);
export const config = { path: '/api/card', method: 'GET' };
