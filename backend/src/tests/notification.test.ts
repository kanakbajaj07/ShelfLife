import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';

// Mock the auth middleware before importing app
jest.mock('../middlewares/auth.middleware', () => {
    return {
        authenticate: (req: any, res: any, next: any) => {
            // We simulate an authenticated user with a specific store_id for testing
            req.user = { id: 'test-user-id', store_id: 'test-store-id', is_active: true };
            // If there's a custom header we can use it to override user behavior for cross-user tests
            if (req.headers['x-test-user-id']) {
                req.user.id = req.headers['x-test-user-id'];
            }
            if (req.headers['x-test-store-id']) {
                req.user.store_id = req.headers['x-test-store-id'];
            }
            if (req.headers['x-unauthenticated']) {
                return res.status(401).json({ message: 'Unauthorized' });
            }
            next();
        },
        verifyFirebaseToken: (req: any, res: any, next: any) => {
            req.user = { firebase_uid: 'test-uid' };
            next();
        },
        authorize: (allowedRoles: string[]) => {
            return (req: any, res: any, next: any) => next();
        }
    };
});

// Mock the notification repository to avoid hitting real DB during unit tests
const mockNotifications: any[] = [];

jest.mock('../repositories/notification.repository', () => {
    return {
        __esModule: true,
        default: {
            create: jest.fn<any>().mockImplementation((data: any) => {
                const notif = { ...data, id: 'notif-1', is_read: false };
                mockNotifications.push(notif);
                return Promise.resolve(notif);
            }),
            findByUser: jest.fn<any>().mockImplementation((user_id: string, store_id: string) => {
                return Promise.resolve(mockNotifications.filter(n => n.user_id === user_id && n.store_id === store_id));
            }),
            countUnread: jest.fn<any>().mockImplementation((user_id: string, store_id: string) => {
                return Promise.resolve(mockNotifications.filter(n => n.user_id === user_id && n.store_id === store_id && !n.is_read).length);
            }),
            findById: jest.fn<any>().mockImplementation((id: string, user_id: string, store_id: string) => {
                const n = mockNotifications.find(n => n.id === id);
                if (n && n.user_id === user_id && n.store_id === store_id) {
                    return Promise.resolve(n);
                }
                return Promise.resolve(null);
            }),
            markAsRead: jest.fn<any>().mockImplementation((id: string, user_id: string, store_id: string) => {
                const n = mockNotifications.find(n => n.id === id && n.user_id === user_id && n.store_id === store_id);
                if (n) {
                    n.is_read = true;
                    return Promise.resolve(n);
                }
                return Promise.resolve(null);
            }),
            markAllAsRead: jest.fn<any>().mockImplementation((user_id: string, store_id: string) => {
                let count = 0;
                mockNotifications.forEach(n => {
                    if (n.user_id === user_id && n.store_id === store_id && !n.is_read) {
                        n.is_read = true;
                        count++;
                    }
                });
                return Promise.resolve(count);
            })
        }
    };
});

import app from '../app';

describe('Notification API', () => {

    beforeAll(() => {
        // Clear mock array
        mockNotifications.length = 0;
    });

    it('should reject unauthenticated requests', async () => {
        const res = await request(app)
            .get('/api/notifications')
            .set('x-unauthenticated', 'true');
        expect(res.statusCode).toBe(401);
    });

    it('should allow owner to create and retrieve their notifications', async () => {
        // Create test notification
        const createRes = await request(app)
            .post('/api/notifications/test')
            .send({
                title: 'Test Notification',
                message: 'Hello World',
                type: 'SYSTEM'
            });
        expect(createRes.statusCode).toBe(201);
        expect(createRes.body.data.title).toBe('Test Notification');

        // Retrieve notifications
        const getRes = await request(app).get('/api/notifications');
        expect(getRes.statusCode).toBe(200);
        expect(getRes.body.data.length).toBe(1);
    });

    it('should calculate unread count correctly', async () => {
        const getRes = await request(app).get('/api/notifications/unread-count');
        expect(getRes.statusCode).toBe(200);
        expect(getRes.body.data.count).toBe(1);
    });

    it('should mark one notification as read', async () => {
        const res = await request(app).patch('/api/notifications/notif-1/read');
        expect(res.statusCode).toBe(200);
        expect(res.body.data.is_read).toBe(true);

        // Check count again
        const countRes = await request(app).get('/api/notifications/unread-count');
        expect(countRes.body.data.count).toBe(0);
    });

    it('should mark all notifications as read', async () => {
        // Create another unread
        await request(app).post('/api/notifications/test').send({
            title: 'Another', message: 'Notif', type: 'SYSTEM'
        });

        const res = await request(app).patch('/api/notifications/read-all');
        expect(res.statusCode).toBe(200);
        expect(res.body.data.updated_count).toBe(1);
    });

    it('should not allow user to retrieve another user\'s notification (cross-store)', async () => {
        const res = await request(app)
            .get('/api/notifications')
            .set('x-test-user-id', 'other-user')
            .set('x-test-store-id', 'other-store');
        
        expect(res.statusCode).toBe(200);
        // Should be empty for the other user/store
        expect(res.body.data.length).toBe(0);
    });

    it('should handle invalid notification ID correctly (404)', async () => {
        const res = await request(app).patch('/api/notifications/invalid-id/read');
        expect(res.statusCode).toBe(404);
    });

});
