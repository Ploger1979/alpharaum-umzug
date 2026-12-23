import mongoose, { Schema, Document, Model } from 'mongoose';

export type DispatchStatus = 'geplant' | 'bestaetigt' | 'unterwegs' | 'erledigt' | 'storniert';

export interface IDispatchJob extends Document {
    title: string;
    date: string; // YYYY-MM-DD
    startTime: string; // HH:mm
    endTime: string; // HH:mm
    customerName: string;
    customerPhone: string;
    fromAddress: string;
    toAddress: string;
    vehicle: string;
    crew: string[];
    status: DispatchStatus;
    price: number;
    notes: string;
    requestId?: string;
    offerId?: string;
    createdByEmail?: string;
    createdAt: Date;
    updatedAt: Date;
}

const DispatchJobSchema: Schema = new Schema(
    {
        title: { type: String, required: true, trim: true },
        date: { type: String, required: true, index: true }, // YYYY-MM-DD
        startTime: { type: String, default: '08:00' },
        endTime: { type: String, default: '14:00' },
        customerName: { type: String, default: '', trim: true },
        customerPhone: { type: String, default: '', trim: true },
        fromAddress: { type: String, default: '', trim: true },
        toAddress: { type: String, default: '', trim: true },
        vehicle: { type: String, default: 'Sprinter 3,5t', trim: true },
        crew: [{ type: String }],
        status: {
            type: String,
            enum: ['geplant', 'bestaetigt', 'unterwegs', 'erledigt', 'storniert'],
            default: 'bestaetigt',
        },
        price: { type: Number, default: 0 },
        notes: { type: String, default: '' },
        requestId: { type: String, default: '' },
        offerId: { type: String, default: '' },
        createdByEmail: { type: String, default: '' },
    },
    { timestamps: true }
);

const DispatchJob: Model<IDispatchJob> =
    mongoose.models.DispatchJob || mongoose.model<IDispatchJob>('DispatchJob', DispatchJobSchema);

export default DispatchJob;
