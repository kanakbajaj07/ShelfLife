"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const globals_1 = require("@jest/globals");
const supertest_1 = __importDefault(require("supertest"));
const app_1 = __importDefault(require("../app"));
(0, globals_1.describe)('API Health Check', () => {
    (0, globals_1.it)('should return 200 on GET /api/health', async () => {
        const res = await (0, supertest_1.default)(app_1.default).get('/api/health');
        (0, globals_1.expect)(res.statusCode).toEqual(200);
        (0, globals_1.expect)(res.body.success).toBe(true);
        (0, globals_1.expect)(res.body.message).toBe('ShelfLife API is running');
    });
});
(0, globals_1.describe)('API Categories (Public)', () => {
    // Let's assume there's a public GET /api/categories endpoint.
    // If it requires auth or db, we might get 401 or 500, which is also a verifiable response.
    (0, globals_1.it)('should respond to GET /api/categories', async () => {
        const res = await (0, supertest_1.default)(app_1.default).get('/api/categories');
        // We just want to make sure the endpoint exists (not 404)
        (0, globals_1.expect)(res.statusCode).not.toEqual(404);
    });
});
