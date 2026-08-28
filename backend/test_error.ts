import { Request, Response } from 'express';
import wasteController from './src/controllers/waste.controller';

const req = { body: {} } as Request;
const res = { 
    status: (code: number) => ({ json: (data: any) => console.log('STATUS:', code, 'DATA:', data) }) 
} as unknown as Response;

wasteController.createWasteRecord(req, res, (err: any) => {
    console.log('NEXT called with error:', err);
    console.log('Is AppError?', err.constructor.name);
    console.log('instanceof AppError?', err instanceof require('./src/utils/AppError').default);
});
