import { POST } from '../../api/webhook.js';
export default (req) => POST(req);
export const config = { path: '/api/webhook', method: 'POST' };
